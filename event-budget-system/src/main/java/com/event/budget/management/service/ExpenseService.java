package com.event.budget.management.service;

import com.event.budget.management.dto.request.ExpenseRequest;
import com.event.budget.management.dto.response.ExpenseResponse;
import com.event.budget.management.entity.BudgetCategory;
import com.event.budget.management.entity.Event;
import com.event.budget.management.entity.Expense;
import com.event.budget.management.entity.User;
import com.event.budget.management.entity.enums.ApprovalStatus;
import com.event.budget.management.exception.BadRequestException;
import com.event.budget.management.exception.BudgetExceededException;
import com.event.budget.management.exception.ResourceNotFoundException;
import com.event.budget.management.repository.BudgetCategoryRepository;
import com.event.budget.management.repository.EventRepository;
import com.event.budget.management.repository.ExpenseRepository;
import com.event.budget.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final EventRepository eventRepository;
    private final BudgetCategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final AuditLogService auditLogService;

    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest req, MultipartFile receipt, Authentication auth) {
        User user = currentUser(auth);

        Event event = eventRepository.findById(req.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + req.getEventId()));

        if (event.isBudgetLocked()) {
            throw new BudgetExceededException("Budget for event '" + event.getName() + "' is locked");
        }

        BudgetCategory cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.getCategoryId()));

        if (!cat.getEvent().getId().equals(event.getId())) {
            throw new BadRequestException("Category does not belong to the specified event");
        }

        String receiptPath = null;
        if (receipt != null && !receipt.isEmpty()) {
            receiptPath = fileStorageService.storeFile(receipt);
        }

        Expense expense = Expense.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .amount(req.getAmount())
                .receiptPath(receiptPath)
                .status(ApprovalStatus.PENDING)
                .approvalLevel("COORDINATOR")
                .event(event)
                .category(cat)
                .requestedBy(user)
                .build();

        expense = expenseRepository.save(expense);

        auditLogService.log("EXPENSE_REQUESTED", "EXPENSE", expense.getId(),
                "Expense '" + expense.getTitle() + "' for amount " + expense.getAmount() + " in category " + cat.getName(),
                user);

        return toResponse(expense);
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> listAll() {
        return expenseRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> listByEvent(Long eventId) {
        return expenseRepository.findByEventId(eventId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> listByStatus(ApprovalStatus status) {
        return expenseRepository.findByStatus(status).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ExpenseResponse getExpense(Long id) {
        return toResponse(expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id)));
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public ExpenseResponse toResponse(Expense e) {
        return ExpenseResponse.builder()
                .id(e.getId())
                .title(e.getTitle())
                .description(e.getDescription())
                .amount(e.getAmount())
                .receiptPath(e.getReceiptPath())
                .status(e.getStatus())
                .approvalLevel(e.getApprovalLevel())
                .eventId(e.getEvent().getId())
                .eventName(e.getEvent().getName())
                .categoryId(e.getCategory().getId())
                .categoryName(e.getCategory().getName())
                .requestedByUsername(e.getRequestedBy().getUsername())
                .createdAt(e.getCreatedAt())
                .build();
    }
}
