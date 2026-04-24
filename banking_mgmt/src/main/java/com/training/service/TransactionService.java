package com.training.service;

import com.training.dto.*;
import com.training.entity.Account;
import com.training.entity.Transaction;
import com.training.entity.TransactionType;
import com.training.exception.BadRequestException;
import com.training.exception.InsufficientBalanceException;
import com.training.exception.ResourceNotFoundException;
import com.training.repository.AccountRepository;
import com.training.repository.TransactionRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for core banking transactions: Deposit, Withdraw, Transfer.
 * All methods are @Transactional for ACID compliance.
 * Uses optimistic locking (@Version on Account) to prevent race conditions.
 */
@Slf4j
@Service
public class TransactionService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public TransactionService(AccountRepository accountRepository,
                              TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    /**
     * Deposit money into an account.
     */
    @Transactional
    public TransactionResponse deposit(Long userId, DepositRequest request) {
        Account account = getAccountAndValidateOwnership(request.getAccountId(), userId);

        // Credit the amount
        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);

        // Log the transaction
        Transaction transaction = Transaction.builder()
                .type(TransactionType.DEPOSIT)
                .amount(request.getAmount())
                .balanceAfter(account.getBalance())
                .description("Deposit of ₹" + request.getAmount())
                .sourceAccount(account)
                .build();

        Transaction saved = transactionRepository.save(transaction);
        log.info("Deposit: ₹{} to account {}", request.getAmount(), account.getAccountNumber());

        return mapToResponse(saved);
    }

    /**
     * Withdraw money from an account.
     * Validates sufficient balance before processing.
     */
    @Transactional
    public TransactionResponse withdraw(Long userId, WithdrawRequest request) {
        Account account = getAccountAndValidateOwnership(request.getAccountId(), userId);

        // Check sufficient balance
        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException(account.getId());
        }

        // Debit the amount
        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);

        // Log the transaction
        Transaction transaction = Transaction.builder()
                .type(TransactionType.WITHDRAWAL)
                .amount(request.getAmount())
                .balanceAfter(account.getBalance())
                .description("Withdrawal of ₹" + request.getAmount())
                .sourceAccount(account)
                .build();

        Transaction saved = transactionRepository.save(transaction);
        log.info("Withdrawal: ₹{} from account {}", request.getAmount(), account.getAccountNumber());

        return mapToResponse(saved);
    }

    /**
     * Transfer money between two accounts.
     * Validates ownership of source account and sufficient balance.
     * Atomically debits source and credits target.
     */
    @Transactional
    public TransactionResponse transfer(Long userId, TransferRequest request) {
        if (request.getFromAccountId().equals(request.getToAccountId())) {
            throw new BadRequestException("Cannot transfer to the same account");
        }

        Account sourceAccount = getAccountAndValidateOwnership(request.getFromAccountId(), userId);
        Account targetAccount = accountRepository.findById(request.getToAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", request.getToAccountId()));

        // Check sufficient balance
        if (sourceAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException(sourceAccount.getId());
        }

        // Debit source, credit target
        sourceAccount.setBalance(sourceAccount.getBalance().subtract(request.getAmount()));
        targetAccount.setBalance(targetAccount.getBalance().add(request.getAmount()));

        accountRepository.save(sourceAccount);
        accountRepository.save(targetAccount);

        // Log transaction for source account (debit)
        Transaction debitTransaction = Transaction.builder()
                .type(TransactionType.TRANSFER)
                .amount(request.getAmount())
                .balanceAfter(sourceAccount.getBalance())
                .description("Transfer to account " + targetAccount.getAccountNumber())
                .sourceAccount(sourceAccount)
                .targetAccount(targetAccount)
                .build();

        // Log transaction for target account (credit)
        Transaction creditTransaction = Transaction.builder()
                .type(TransactionType.TRANSFER)
                .amount(request.getAmount())
                .balanceAfter(targetAccount.getBalance())
                .description("Transfer from account " + sourceAccount.getAccountNumber())
                .sourceAccount(targetAccount)
                .targetAccount(sourceAccount)
                .build();

        transactionRepository.save(debitTransaction);
        transactionRepository.save(creditTransaction);

        log.info("Transfer: ₹{} from {} to {}",
                request.getAmount(),
                sourceAccount.getAccountNumber(),
                targetAccount.getAccountNumber());

        return mapToResponse(debitTransaction);
    }

    /**
     * Get paginated transaction history for an account.
     */
    public Page<TransactionResponse> getTransactionHistory(Long accountId, Pageable pageable) {
        // Verify account exists
        if (!accountRepository.existsById(accountId)) {
            throw new ResourceNotFoundException("Account", "id", accountId);
        }

        return transactionRepository.findBySourceAccountId(accountId, pageable)
                .map(this::mapToResponse);
    }

    /**
     * Get all transactions for an account (non-paginated).
     */
    public List<TransactionResponse> getAllTransactions(Long accountId) {
        return transactionRepository.findBySourceAccountIdOrderByTimestampDesc(accountId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Fetch account by ID and validate that it belongs to the given user.
     */
    private Account getAccountAndValidateOwnership(Long accountId, Long userId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", accountId));

        if (!account.getUser().getId().equals(userId)) {
            throw new BadRequestException("Account does not belong to the authenticated user");
        }

        return account;
    }

    /**
     * Map Transaction entity → TransactionResponse DTO.
     */
    private TransactionResponse mapToResponse(Transaction transaction) {
        return TransactionResponse.builder()
                .id(transaction.getId())
                .type(transaction.getType().name())
                .amount(transaction.getAmount())
                .balanceAfter(transaction.getBalanceAfter())
                .description(transaction.getDescription())
                .timestamp(transaction.getTimestamp())
                .build();
    }
}
