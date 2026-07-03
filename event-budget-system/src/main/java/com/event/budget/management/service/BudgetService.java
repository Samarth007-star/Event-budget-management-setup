package com.event.budget.management.service;

import com.event.budget.management.dto.response.BudgetSummaryResponse;
import com.event.budget.management.dto.response.CategoryResponse;
import com.event.budget.management.entity.BudgetCategory;
import com.event.budget.management.entity.Event;
import com.event.budget.management.exception.ResourceNotFoundException;
import com.event.budget.management.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final EventRepository eventRepository;

    @Transactional(readOnly = true)
    public BudgetSummaryResponse getEventBudgetSummary(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + eventId));

        BigDecimal totalSpent = event.getCategories().stream()
                .map(BudgetCategory::getSpentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<CategoryResponse> cats = event.getCategories().stream()
                .map(c -> CategoryResponse.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .allocatedAmount(c.getAllocatedAmount())
                        .spentAmount(c.getSpentAmount())
                        .remainingAmount(c.getAllocatedAmount().subtract(c.getSpentAmount()))
                        .build()).toList();

        return BudgetSummaryResponse.builder()
                .eventId(event.getId())
                .eventName(event.getName())
                .totalBudget(event.getTotalBudget())
                .totalSpent(totalSpent)
                .totalRemaining(event.getTotalBudget().subtract(totalSpent))
                .budgetLocked(event.isBudgetLocked())
                .categories(cats)
                .build();
    }
}
