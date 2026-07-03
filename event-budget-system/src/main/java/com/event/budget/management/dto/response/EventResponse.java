package com.event.budget.management.dto.response;

import com.event.budget.management.entity.enums.EventStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EventResponse {
    private Long id;
    private String name;
    private String description;
    private String type;
    private BigDecimal totalBudget;
    private BigDecimal totalSpent;
    private BigDecimal totalRemaining;
    private LocalDate startDate;
    private LocalDate endDate;
    private EventStatus status;
    private boolean budgetLocked;
    private String createdByUsername;
    private LocalDateTime createdAt;
    private List<CategoryResponse> categories;
}
