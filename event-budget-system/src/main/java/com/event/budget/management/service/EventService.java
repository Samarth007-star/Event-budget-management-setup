package com.event.budget.management.service;

import com.event.budget.management.dto.request.CategoryRequest;
import com.event.budget.management.dto.request.EventRequest;
import com.event.budget.management.dto.response.CategoryResponse;
import com.event.budget.management.dto.response.EventResponse;
import com.event.budget.management.entity.BudgetCategory;
import com.event.budget.management.entity.Event;
import com.event.budget.management.entity.User;
import com.event.budget.management.entity.enums.EventStatus;
import com.event.budget.management.exception.BadRequestException;
import com.event.budget.management.exception.ResourceNotFoundException;
import com.event.budget.management.repository.EventRepository;
import com.event.budget.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public EventResponse createEvent(EventRequest req, Authentication auth) {
        User user = currentUser(auth);

        BigDecimal categoryTotal = req.getCategories().stream()
                .map(CategoryRequest::getAllocatedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (categoryTotal.compareTo(req.getTotalBudget()) > 0) {
            throw new BadRequestException(
                    "Sum of category allocations (" + categoryTotal + ") exceeds total budget (" + req.getTotalBudget() + ")");
        }

        Event event = Event.builder()
                .name(req.getName())
                .description(req.getDescription())
                .type(req.getType())
                .totalBudget(req.getTotalBudget())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .status(EventStatus.PLANNING)
                .budgetLocked(false)
                .createdBy(user)
                .build();

        for (CategoryRequest c : req.getCategories()) {
            BudgetCategory bc = BudgetCategory.builder()
                    .name(c.getName())
                    .allocatedAmount(c.getAllocatedAmount())
                    .spentAmount(BigDecimal.ZERO)
                    .event(event)
                    .build();
            event.getCategories().add(bc);
        }

        event = eventRepository.save(event);

        auditLogService.log("EVENT_CREATED", "EVENT", event.getId(),
                "Created event '" + event.getName() + "' with budget " + event.getTotalBudget(), user);

        return toResponse(event);
    }

    @Transactional(readOnly = true)
    public List<EventResponse> listEvents() {
        return eventRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public EventResponse getEvent(Long id) {
        Event e = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));
        return toResponse(e);
    }

    @Transactional
    public EventResponse updateStatus(Long id, EventStatus status, Authentication auth) {
        User user = currentUser(auth);
        Event e = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));
        EventStatus old = e.getStatus();
        e.setStatus(status);
        e = eventRepository.save(e);
        auditLogService.log("EVENT_STATUS_CHANGED", "EVENT", e.getId(),
                "Status: " + old + " -> " + status, user);
        return toResponse(e);
    }

    @Transactional
    public void deleteEvent(Long id, Authentication auth) {
        User user = currentUser(auth);
        Event e = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));
        eventRepository.delete(e);
        auditLogService.log("EVENT_DELETED", "EVENT", id, "Deleted event '" + e.getName() + "'", user);
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public EventResponse toResponse(Event e) {
        BigDecimal totalSpent = e.getCategories().stream()
                .map(BudgetCategory::getSpentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalRemaining = e.getTotalBudget().subtract(totalSpent);

        List<CategoryResponse> cats = e.getCategories().stream()
                .map(c -> CategoryResponse.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .allocatedAmount(c.getAllocatedAmount())
                        .spentAmount(c.getSpentAmount())
                        .remainingAmount(c.getAllocatedAmount().subtract(c.getSpentAmount()))
                        .build()).toList();

        return EventResponse.builder()
                .id(e.getId())
                .name(e.getName())
                .description(e.getDescription())
                .type(e.getType())
                .totalBudget(e.getTotalBudget())
                .totalSpent(totalSpent)
                .totalRemaining(totalRemaining)
                .startDate(e.getStartDate())
                .endDate(e.getEndDate())
                .status(e.getStatus())
                .budgetLocked(e.isBudgetLocked())
                .createdByUsername(e.getCreatedBy() != null ? e.getCreatedBy().getUsername() : null)
                .createdAt(e.getCreatedAt())
                .categories(cats)
                .build();
    }
}
