package com.training.controller;

import com.training.dto.ApiResponse;
import com.training.dto.LoanCalculationRequest;
import com.training.dto.LoanCalculationResponse;
import com.training.service.LoanService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    @PostMapping("/calculate-emi")
    public ResponseEntity<ApiResponse<LoanCalculationResponse>> calculateEmi(
            @Valid @RequestBody LoanCalculationRequest request) {

        LoanCalculationResponse result = loanService.calculateEmi(request);
        return ResponseEntity.ok(ApiResponse.success("EMI calculated successfully", result));
    }
}
