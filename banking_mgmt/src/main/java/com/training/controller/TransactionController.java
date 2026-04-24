package com.training.controller;

import com.training.dto.*;
import com.training.security.CustomUserDetails;
import com.training.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

   
    @PostMapping("/deposit")
    public ResponseEntity<ApiResponse<TransactionResponse>> deposit(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody DepositRequest request) {

        TransactionResponse transaction = transactionService.deposit(
                userDetails.getUser().getId(), request);

        return ResponseEntity.ok(ApiResponse.success("Deposit successful", transaction));
    }

    @PostMapping("/withdraw")
    public ResponseEntity<ApiResponse<TransactionResponse>> withdraw(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody WithdrawRequest request) {

        TransactionResponse transaction = transactionService.withdraw(
                userDetails.getUser().getId(), request);

        return ResponseEntity.ok(ApiResponse.success("Withdrawal successful", transaction));
    }

    @PostMapping("/transfer")
    public ResponseEntity<ApiResponse<TransactionResponse>> transfer(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody TransferRequest request) {

        TransactionResponse transaction = transactionService.transfer(
                userDetails.getUser().getId(), request);

        return ResponseEntity.ok(ApiResponse.success("Transfer successful", transaction));
    }

    @GetMapping("/history/{accountId}")
    public ResponseEntity<ApiResponse<Page<TransactionResponse>>> getTransactionHistory(
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("timestamp").descending());
        Page<TransactionResponse> history = transactionService.getTransactionHistory(accountId, pageable);

        return ResponseEntity.ok(ApiResponse.success(history));
    }
}
