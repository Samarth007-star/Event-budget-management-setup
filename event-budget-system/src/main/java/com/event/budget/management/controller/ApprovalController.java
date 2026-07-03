package com.event.budget.management.controller;

import com.event.budget.management.dto.ApiResponse;
import com.event.budget.management.dto.request.ApprovalRequest;
import com.event.budget.management.dto.response.ApprovalResponse;
import com.event.budget.management.dto.response.AuditLogResponse;
import com.event.budget.management.service.ApprovalService;
import com.event.budget.management.service.AuditLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/approvals")
@RequiredArgsConstructor
public class ApprovalController {

    private final ApprovalService approvalService;
    private final AuditLogService auditLogService;

    @PostMapping("/expense/{expenseId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','COORDINATOR')")
    public ResponseEntity<ApiResponse<ApprovalResponse>> processApproval(
            @PathVariable Long expenseId,
            @Valid @RequestBody ApprovalRequest req,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Approval processed",
                approvalService.processApproval(expenseId, req, auth)));
    }

    @GetMapping("/expense/{expenseId}")
    public ResponseEntity<ApiResponse<List<ApprovalResponse>>> listForExpense(@PathVariable Long expenseId) {
        return ResponseEntity.ok(ApiResponse.ok("Approvals",
                approvalService.getApprovalsForExpense(expenseId)));
    }

    @GetMapping("/audit")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<List<AuditLogResponse>>> auditLogs() {
        return ResponseEntity.ok(ApiResponse.ok("Audit logs", auditLogService.getAllLogs()));
    }

    @GetMapping("/audit/{entityType}/{entityId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<List<AuditLogResponse>>> auditTimeline(
            @PathVariable String entityType, @PathVariable Long entityId) {
        return ResponseEntity.ok(ApiResponse.ok("Activity timeline",
                auditLogService.getLogsForEntity(entityType, entityId)));
    }
}
