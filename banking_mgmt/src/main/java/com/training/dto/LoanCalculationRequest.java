package com.training.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

/**
 * DTO for loan EMI calculation requests.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoanCalculationRequest {

    @NotNull(message = "Principal amount is required")
    @Positive(message = "Principal must be positive")
    private BigDecimal principal;

    @NotNull(message = "Annual interest rate is required")
    @Positive(message = "Annual rate must be positive")
    private BigDecimal annualRate;

    @NotNull(message = "Tenure in months is required")
    @Positive(message = "Tenure must be positive")
    private Integer tenureMonths;
}
