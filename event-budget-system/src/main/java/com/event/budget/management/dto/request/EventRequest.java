package com.event.budget.management.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class EventRequest {

    @NotBlank
    private String name;

    private String description;

    @NotBlank
    @Pattern(regexp = "INDOOR|OUTDOOR", message = "type must be INDOOR or OUTDOOR")
    private String type;

    @NotNull
    @Positive
    private BigDecimal totalBudget;

    @NotNull
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;

    @Valid
    @NotEmpty(message = "At least one budget category is required")
    private List<CategoryRequest> categories;
}
