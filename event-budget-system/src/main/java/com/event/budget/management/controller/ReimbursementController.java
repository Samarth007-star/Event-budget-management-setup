package com.event.budget.management.controller;

import com.event.budget.management.dto.ApiResponse;
import com.event.budget.management.dto.request.ApprovalRequest;
import com.event.budget.management.dto.request.ReimbursementRequest;
import com.event.budget.management.dto.response.ReimbursementResponse;
import com.event.budget.management.service.ReimbursementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reimbursements")
@RequiredArgsConstructor
public class ReimbursementController {

    private final ReimbursementService reimbursementService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','COORDINATOR')")
    public ResponseEntity<ApiResponse<ReimbursementResponse>> request(@Valid @RequestBody ReimbursementRequest req,
                                                                      Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Reimbursement requested",
                reimbursementService.requestReimbursement(req, auth)));
    }

    @PutMapping("/{id}/process")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<ReimbursementResponse>> process(@PathVariable Long id,
                                                                      @Valid @RequestBody ApprovalRequest req,
                                                                      Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Reimbursement processed",
                reimbursementService.processReimbursement(id, req, auth)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<List<ReimbursementResponse>>> all() {
        return ResponseEntity.ok(ApiResponse.ok("Reimbursements", reimbursementService.listAll()));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<List<ReimbursementResponse>>> mine(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("My reimbursements",
                reimbursementService.listMine(auth)));
    }
}
