package com.training.service;

import com.training.dto.AccountResponse;
import com.training.dto.CreateAccountRequest;
import com.training.entity.Account;
import com.training.entity.User;
import com.training.exception.ResourceNotFoundException;
import com.training.repository.AccountRepository;
import com.training.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for bank account management operations.
 */
@Slf4j
@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;

    public AccountService(AccountRepository accountRepository, UserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    /**
     * Create a new bank account for a user.
     * Generates a unique 10-digit account number.
     */
    @Transactional
    public AccountResponse createAccount(Long userId, CreateAccountRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        // Generate a unique 10-digit account number
        String accountNumber = generateAccountNumber();

        Account account = Account.builder()
                .accountNumber(accountNumber)
                .balance(BigDecimal.ZERO)
                .accountType(request.getAccountType())
                .user(user)
                .build();

        Account savedAccount = accountRepository.save(account);
        log.info("Account created: {} for user: {}", accountNumber, user.getEmail());

        return mapToResponse(savedAccount);
    }

    /**
     * Get all accounts owned by a specific user.
     */
    public List<AccountResponse> getAccountsByUser(Long userId) {
        return accountRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get a single account by its ID.
     */
    public AccountResponse getAccountById(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", accountId));
        return mapToResponse(account);
    }

    /**
     * Generate a unique 10-digit account number.
     */
    private String generateAccountNumber() {
        return String.valueOf(1000000000L + (long) (Math.random() * 9000000000L));
    }

    /**
     * Map Account entity → AccountResponse DTO.
     */
    private AccountResponse mapToResponse(Account account) {
        return AccountResponse.builder()
                .id(account.getId())
                .accountNumber(account.getAccountNumber())
                .balance(account.getBalance())
                .accountType(account.getAccountType().name())
                .createdAt(account.getCreatedAt())
                .build();
    }
}
