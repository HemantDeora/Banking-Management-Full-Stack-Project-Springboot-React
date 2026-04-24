package com.training.service;

import com.training.dto.LoanCalculationRequest;
import com.training.dto.LoanCalculationResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

/**
 * Service for loan EMI and interest calculations.
 * Uses the standard EMI formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1)
 * where:
 *   P = principal amount
 *   r = monthly interest rate (annual rate / 12 / 100)
 *   n = tenure in months
 */
@Service
public class LoanService {

    /**
     * Calculate EMI, total payment, and total interest for a loan.
     */
    public LoanCalculationResponse calculateEmi(LoanCalculationRequest request) {
        BigDecimal principal = request.getPrincipal();
        BigDecimal annualRate = request.getAnnualRate();
        int tenureMonths = request.getTenureMonths();

        // Monthly interest rate: annual rate / 12 / 100
        BigDecimal monthlyRate = annualRate
                .divide(BigDecimal.valueOf(12), 10, RoundingMode.HALF_UP)
                .divide(BigDecimal.valueOf(100), 10, RoundingMode.HALF_UP);

        // EMI formula: P × r × (1+r)^n / ((1+r)^n - 1)
        BigDecimal onePlusR = BigDecimal.ONE.add(monthlyRate);
        BigDecimal power = onePlusR.pow(tenureMonths, MathContext.DECIMAL128);

        BigDecimal numerator = principal.multiply(monthlyRate).multiply(power);
        BigDecimal denominator = power.subtract(BigDecimal.ONE);

        BigDecimal emi = numerator.divide(denominator, 2, RoundingMode.HALF_UP);
        BigDecimal totalPayment = emi.multiply(BigDecimal.valueOf(tenureMonths))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalInterest = totalPayment.subtract(principal)
                .setScale(2, RoundingMode.HALF_UP);

        return LoanCalculationResponse.builder()
                .emi(emi)
                .totalPayment(totalPayment)
                .totalInterest(totalInterest)
                .build();
    }
}
