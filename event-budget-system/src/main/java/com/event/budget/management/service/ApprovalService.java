package com.event.budget.management.service;

import com.event.budget.management.dto.request.ApprovalRequest;
import com.event.budget.management.dto.response.ApprovalResponse;
import com.event.budget.management.entity.Approval;
import com.event.budget.management.entity.BudgetCategory;
import com.event.budget.management.entity.Event;
import com.event.budget.management.entity.Expense;
import com.event.budget.management.entity.User;
import com.event.budget.management.entity.enums.ApprovalStatus;
import com.event.budget.management.entity.enums.RoleType;
import com.event.budget.management.exception.BadRequestException;
import com.event.budget.management.exception.BudgetExceededException;
import com.event.budget.management.exception.ResourceNotFoundException;
import com.event.budget.management.exception.UnauthorizedException;
import com.event.budget.management.repository.ApprovalRepository;
import com.event.budget.management.repository.BudgetCategoryRepository;
import com.event.budget.management.repository.EventRepository;
import com.event.budget.management.repository.ExpenseRepository;
import com.event.budget.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ApprovalService {

    private final ApprovalRepository approvalRepository;
    private final ExpenseRepository expenseRepository;
    private final BudgetCategoryRepository categoryRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    /**
     * Multi-level approval workflow:
     *   COORDINATOR -> MANAGER -> ADMIN
     * Each level can either APPROVE (advances to next level or finalizes) or REJECT (terminates).
     */
    @Transactional
    public ApprovalResponse processApproval(Long expenseId, ApprovalRequest req, Authentication auth) {
        User approver = currentUser(auth);

        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + expenseId));

        if (expense.getStatus() != ApprovalStatus.PENDING) {
            throw new BadRequestException("Expense already finalized with status " + expense.getStatus());
        }

        String currentLevel = expense.getApprovalLevel();
        if (currentLevel == null) currentLevel = "COORDINATOR";

        // Check the approver's role matches the current required level
        RoleType approverRole = approver.getRole();
        if (!approverRole.name().equals(currentLevel)) {
            throw new UnauthorizedException(
                    "Expense currently requires " + currentLevel + " approval, you are " + approverRole);
        }

        ApprovalStatus decision = ApprovalStatus.valueOf(req.getDecision());

        Approval approval = Approval.builder()
                .expense(expense)
                .approver(approver)
                .status(decision)
                .comment(req.getComment())
                .approvalLevel(currentLevel)
                .build();
        approval = approvalRepository.save(approval);

        if (decision == ApprovalStatus.REJECTED) {
            expense.setStatus(ApprovalStatus.REJECTED);
            expenseRepository.save(expense);
            auditLogService.log("EXPENSE_REJECTED", "EXPENSE", expense.getId(),
                    "Rejected at " + currentLevel + " by " + approver.getUsername(), approver);
            return toResponse(approval);
        }

        // APPROVED at this level — advance to next or finalize
        String next = nextLevel(currentLevel);
        if (next == null) {
            // Final approval — apply expense to category, lock budget if exceeded
            applyApprovedExpense(expense, approver);
            expense.setStatus(ApprovalStatus.APPROVED);
            expense.setApprovalLevel("FINAL");
            expenseRepository.save(expense);
            auditLogService.log("EXPENSE_APPROVED", "EXPENSE", expense.getId(),
                    "Final approval at ADMIN by " + approver.getUsername(), approver);
        } else {
            expense.setApprovalLevel(next);
            expenseRepository.save(expense);
            auditLogService.log("EXPENSE_ADVANCED", "EXPENSE", expense.getId(),
                    "Approved at " + currentLevel + ", advanced to " + next + " by " + approver.getUsername(),
                    approver);
        }

        return toResponse(approval);
    }

    private void applyApprovedExpense(Expense expense, User approver) {
        BudgetCategory cat = expense.getCategory();
        Event event = expense.getEvent();

        BigDecimal newSpent = cat.getSpentAmount().add(expense.getAmount());
        cat.setSpentAmount(newSpent);
        categoryRepository.save(cat);

        // Recompute total spent across event
        BigDecimal totalSpent = event.getCategories().stream()
                .map(BudgetCategory::getSpentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalSpent.compareTo(event.getTotalBudget()) > 0) {
            event.setBudgetLocked(true);
            eventRepository.save(event);
            auditLogService.log("BUDGET_LOCKED", "EVENT", event.getId(),
                    "Budget exceeded — total spent " + totalSpent + " > budget " + event.getTotalBudget(),
                    approver);
            throw new BudgetExceededException(
                    "Approving this expense exceeds the event total budget. Budget is now locked.");
        }
    }

    private String nextLevel(String current) {
        return switch (current) {
            case "COORDINATOR" -> "MANAGER";
            case "MANAGER" -> "ADMIN";
            case "ADMIN" -> null;
            default -> null;
        };
    }

    @Transactional(readOnly = true)
    public List<ApprovalResponse> getApprovalsForExpense(Long expenseId) {
        return approvalRepository.findByExpenseId(expenseId).stream()
                .map(this::toResponse).toList();
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private ApprovalResponse toResponse(Approval a) {
        return ApprovalResponse.builder()
                .id(a.getId())
                .expenseId(a.getExpense().getId())
                .approverUsername(a.getApprover().getUsername())
                .status(a.getStatus())
                .comment(a.getComment())
                .approvalLevel(a.getApprovalLevel())
                .actionedAt(a.getActionedAt())
                .build();
    }
}
