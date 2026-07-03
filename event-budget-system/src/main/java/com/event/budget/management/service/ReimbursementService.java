package com.event.budget.management.service;

import com.event.budget.management.dto.request.ApprovalRequest;
import com.event.budget.management.dto.request.ReimbursementRequest;
import com.event.budget.management.dto.response.ReimbursementResponse;
import com.event.budget.management.entity.Expense;
import com.event.budget.management.entity.Reimbursement;
import com.event.budget.management.entity.User;
import com.event.budget.management.entity.enums.ApprovalStatus;
import com.event.budget.management.exception.BadRequestException;
import com.event.budget.management.exception.ResourceNotFoundException;
import com.event.budget.management.repository.ExpenseRepository;
import com.event.budget.management.repository.ReimbursementRepository;
import com.event.budget.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReimbursementService {

    private final ReimbursementRepository reimbursementRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public ReimbursementResponse requestReimbursement(ReimbursementRequest req, Authentication auth) {
        User user = currentUser(auth);

        Expense expense = expenseRepository.findById(req.getExpenseId())
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + req.getExpenseId()));

        if (expense.getStatus() != ApprovalStatus.APPROVED) {
            throw new BadRequestException("Reimbursement only allowed for APPROVED expenses");
        }

        Reimbursement r = Reimbursement.builder()
                .expense(expense)
                .requestedBy(user)
                .amount(req.getAmount())
                .notes(req.getNotes())
                .status(ApprovalStatus.PENDING)
                .build();

        r = reimbursementRepository.save(r);

        auditLogService.log("REIMBURSEMENT_REQUESTED", "REIMBURSEMENT", r.getId(),
                "Requested " + r.getAmount() + " for expense " + expense.getId(), user);

        return toResponse(r);
    }

    @Transactional
    public ReimbursementResponse processReimbursement(Long id, ApprovalRequest req, Authentication auth) {
        User user = currentUser(auth);
        Reimbursement r = reimbursementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reimbursement not found: " + id));

        if (r.getStatus() != ApprovalStatus.PENDING) {
            throw new BadRequestException("Reimbursement already processed");
        }

        ApprovalStatus decision = ApprovalStatus.valueOf(req.getDecision());
        r.setStatus(decision);
        r.setProcessedAt(LocalDateTime.now());
        r.setNotes(req.getComment() != null ? req.getComment() : r.getNotes());
        r = reimbursementRepository.save(r);

        auditLogService.log("REIMBURSEMENT_" + decision, "REIMBURSEMENT", r.getId(),
                "Processed by " + user.getUsername(), user);

        return toResponse(r);
    }

    @Transactional(readOnly = true)
    public List<ReimbursementResponse> listAll() {
        return reimbursementRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ReimbursementResponse> listMine(Authentication auth) {
        User user = currentUser(auth);
        return reimbursementRepository.findByRequestedById(user.getId()).stream()
                .map(this::toResponse).toList();
    }

    private User currentUser(Authentication auth) {
        return userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private ReimbursementResponse toResponse(Reimbursement r) {
        return ReimbursementResponse.builder()
                .id(r.getId())
                .expenseId(r.getExpense().getId())
                .requestedByUsername(r.getRequestedBy().getUsername())
                .amount(r.getAmount())
                .status(r.getStatus())
                .notes(r.getNotes())
                .requestedAt(r.getRequestedAt())
                .processedAt(r.getProcessedAt())
                .build();
    }
}
