package com.event.budget.management.dto.response;

import com.event.budget.management.entity.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApprovalResponse {
    private Long id;
    private Long expenseId;
    private String approverUsername;
    private ApprovalStatus status;
    private String comment;
    private String approvalLevel;
    private LocalDateTime actionedAt;
}
