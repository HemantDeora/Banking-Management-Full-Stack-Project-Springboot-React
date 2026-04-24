# Banking Management System — Implementation Plan

## Overview

Build a **secure, production-grade Banking Management System** on the existing Spring Boot 4.0.5 scaffold (`com.training` package). The system implements user registration/login with JWT, account management, deposit/withdraw/transfer transactions, transaction history, role-based admin access, and loan interest calculation — all following a clean layered architecture with MNC-level best practices.

### Existing Foundation
- **Spring Boot 4.0.5** / Java 21 / Maven
- Dependencies already in `pom.xml`: Spring Data JPA, Spring WebMVC, MySQL Connector, Lombok, DevTools
- Only `BankingMgmtApplication.java` exists — everything else is to be created

---

## User Review Required

> [!IMPORTANT]
> **MySQL Database**: The plan assumes a local MySQL server running on `localhost:3306` with a database named `banking_mgmt`. You will need to update `application.properties` with your MySQL username/password.

> [!IMPORTANT]
> **New Dependencies**: We need to add **Spring Security**, **jjwt (JWT library)**, and **Jakarta Validation** to `pom.xml`. These are not currently present.

> [!WARNING]
> **Spring Boot 4.x**: This project uses Spring Boot 4.0.5 which is on Jakarta EE 11. All imports use `jakarta.*` namespace. The JWT library (`io.jsonwebtoken:jjwt`) version 0.12.x is compatible.

---

## Proposed Changes

### Phase 1: Dependencies & Configuration

#### [MODIFY] [pom.xml](file:///d:/Content_2026/04_April/Project/banking_mgmt/pom.xml)
Add these dependencies:
- `spring-boot-starter-security` — authentication & authorization
- `spring-boot-starter-validation` — `@Valid`, `@NotBlank`, etc.
- `io.jsonwebtoken:jjwt-api`, `jjwt-impl`, `jjwt-jackson` (v0.12.6) — JWT token generation/parsing

#### [MODIFY] [application.properties](file:///d:/Content_2026/04_April/Project/banking_mgmt/src/main/resources/application.properties)
Configure:
```properties
# MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/banking_mgmt
spring.datasource.username=root
spring.datasource.password=root
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA / Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# JWT
app.jwt.secret=YourBase64EncodedSecretKeyAtLeast256BitsLong
app.jwt.expiration-ms=86400000

# Server
server.port=8080
```

---

### Phase 2: Entity Layer (JPA Models)

Base package: `com.training.entity`

#### [NEW] User.java
```
Fields: id (Long, PK, AUTO), name, email (unique), password, role (Enum: USER/ADMIN), createdAt
Relationships: @OneToMany → List<Account>
Annotations: @Entity, @Table("users"), Lombok @Data/@NoArgsConstructor/@AllArgsConstructor
```

#### [NEW] Account.java
```
Fields: id (Long, PK, AUTO), accountNumber (unique, generated), balance (BigDecimal), accountType (SAVINGS/CURRENT), createdAt
Relationships: @ManyToOne → User, @OneToMany → List<Transaction>
Concurrency: @Version (optimistic locking)
```

#### [NEW] Transaction.java
```
Fields: id (Long, PK, AUTO), type (Enum: DEPOSIT/WITHDRAWAL/TRANSFER), amount (BigDecimal), balanceAfter (BigDecimal), description, timestamp
Relationships: @ManyToOne → Account (source), @ManyToOne → Account (target, nullable for non-transfers)
```

#### [NEW] Role.java (Enum)
```
USER, ADMIN
```

#### [NEW] TransactionType.java (Enum)
```
DEPOSIT, WITHDRAWAL, TRANSFER
```

#### [NEW] AccountType.java (Enum)
```
SAVINGS, CURRENT
```

---

### Phase 3: DTO Layer

Base package: `com.training.dto`

#### [NEW] Request DTOs
| DTO | Fields | Validations |
|-----|--------|-------------|
| `RegisterRequest` | name, email, password | `@NotBlank`, `@Email`, `@Size(min=6)` |
| `LoginRequest` | email, password | `@NotBlank`, `@Email` |
| `CreateAccountRequest` | accountType | `@NotNull` |
| `DepositRequest` | accountId, amount | `@NotNull`, `@DecimalMin("0.01")` |
| `WithdrawRequest` | accountId, amount | `@NotNull`, `@DecimalMin("0.01")` |
| `TransferRequest` | fromAccountId, toAccountId, amount | `@NotNull`, `@DecimalMin("0.01")` |
| `LoanCalculationRequest` | principal, annualRate, tenureMonths | `@NotNull`, `@Positive` |

#### [NEW] Response DTOs
| DTO | Fields |
|-----|--------|
| `AuthResponse` | token, email, role |
| `UserResponse` | id, name, email, role, createdAt |
| `AccountResponse` | id, accountNumber, balance, accountType, createdAt |
| `TransactionResponse` | id, type, amount, balanceAfter, description, timestamp |
| `LoanCalculationResponse` | emi, totalPayment, totalInterest |
| `ApiResponse<T>` | success (boolean), message, data (generic) |

---

### Phase 4: Repository Layer

Base package: `com.training.repository`

#### [NEW] UserRepository.java
```java
extends JpaRepository<User, Long>
- Optional<User> findByEmail(String email)
- boolean existsByEmail(String email)
```

#### [NEW] AccountRepository.java
```java
extends JpaRepository<Account, Long>
- List<Account> findByUserId(Long userId)
- Optional<Account> findByAccountNumber(String accountNumber)
```

#### [NEW] TransactionRepository.java
```java
extends JpaRepository<Transaction, Long>
- List<Transaction> findBySourceAccountIdOrderByTimestampDesc(Long accountId)
- Page<Transaction> findBySourceAccountId(Long accountId, Pageable pageable)
```

---

### Phase 5: Service Layer

Base package: `com.training.service`

#### [NEW] AuthService.java
- `register(RegisterRequest)` → hash password with BCrypt, save user, return AuthResponse
- `login(LoginRequest)` → authenticate, generate JWT, return AuthResponse

#### [NEW] AccountService.java
- `createAccount(userId, CreateAccountRequest)` → generate unique account number, create account
- `getAccountsByUser(userId)` → fetch all accounts for user
- `getAccountById(accountId)` → single account details

#### [NEW] TransactionService.java (all methods `@Transactional`)
- `deposit(userId, DepositRequest)` → add to balance, log transaction
- `withdraw(userId, WithdrawRequest)` → validate sufficient balance, deduct, log
- `transfer(userId, TransferRequest)` → validate both accounts, debit source, credit target, log both
- `getTransactionHistory(accountId, Pageable)` → paginated history

#### [NEW] LoanService.java
- `calculateEmi(LoanCalculationRequest)` → EMI formula: `P × r × (1+r)^n / ((1+r)^n - 1)`

#### [NEW] UserService.java
- `getAllUsers()` → admin only
- `getUserById(id)` → fetch user profile
- `loadUserByUsername(email)` → implements `UserDetailsService` for Spring Security

---

### Phase 6: Security Layer

Base package: `com.training.security`

#### [NEW] JwtTokenProvider.java
- `generateToken(UserDetails)` → create signed JWT with email, role, expiry
- `validateToken(String token)` → verify signature + expiry
- `getEmailFromToken(String token)` → extract subject

#### [NEW] JwtAuthenticationFilter.java
- Extends `OncePerRequestFilter`
- Extracts JWT from `Authorization: Bearer <token>` header
- Validates and sets `SecurityContextHolder`

#### [NEW] SecurityConfig.java
- `@Configuration`, `@EnableWebSecurity`
- `SecurityFilterChain` bean:
  - Disable CSRF (stateless API)
  - Permit: `/api/auth/**`
  - Require `ADMIN` role: `/api/admin/**`
  - Authenticate all other requests
  - Stateless session management
  - Add `JwtAuthenticationFilter` before `UsernamePasswordAuthenticationFilter`
- `PasswordEncoder` bean → `BCryptPasswordEncoder`
- `AuthenticationManager` bean

#### [NEW] CustomUserDetails.java
- Wraps `User` entity, implements `UserDetails`

---

### Phase 7: Controller Layer

Base package: `com.training.controller`

#### [NEW] AuthController.java
| Method | Endpoint | Access |
|--------|----------|--------|
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |

#### [NEW] AccountController.java
| Method | Endpoint | Access |
|--------|----------|--------|
| `POST` | `/api/accounts` | Authenticated |
| `GET` | `/api/accounts` | Authenticated |
| `GET` | `/api/accounts/{id}` | Authenticated |

#### [NEW] TransactionController.java
| Method | Endpoint | Access |
|--------|----------|--------|
| `POST` | `/api/transactions/deposit` | Authenticated |
| `POST` | `/api/transactions/withdraw` | Authenticated |
| `POST` | `/api/transactions/transfer` | Authenticated |
| `GET` | `/api/transactions/history/{accountId}` | Authenticated |

#### [NEW] LoanController.java
| Method | Endpoint | Access |
|--------|----------|--------|
| `POST` | `/api/loans/calculate-emi` | Authenticated |

#### [NEW] AdminController.java
| Method | Endpoint | Access |
|--------|----------|--------|
| `GET` | `/api/admin/users` | ADMIN only |
| `GET` | `/api/admin/users/{id}` | ADMIN only |
| `GET` | `/api/admin/accounts` | ADMIN only |
| `GET` | `/api/admin/transactions` | ADMIN only |

---

### Phase 8: Exception Handling & Utilities

Base package: `com.training.exception`

#### [NEW] GlobalExceptionHandler.java (`@RestControllerAdvice`)
Handle:
- `ResourceNotFoundException` → 404
- `BadRequestException` → 400
- `InsufficientBalanceException` → 400
- `DuplicateResourceException` → 409
- `AccessDeniedException` → 403
- `MethodArgumentNotValidException` → 422 (validation errors)
- Generic `Exception` → 500

#### [NEW] Custom Exception Classes
- `ResourceNotFoundException`
- `BadRequestException`
- `InsufficientBalanceException`
- `DuplicateResourceException`

---

## File Structure Summary

```
src/main/java/com/training/
├── BankingMgmtApplication.java          (existing)
├── entity/
│   ├── User.java
│   ├── Account.java
│   ├── Transaction.java
│   ├── Role.java
│   ├── AccountType.java
│   └── TransactionType.java
├── dto/
│   ├── RegisterRequest.java
│   ├── LoginRequest.java
│   ├── CreateAccountRequest.java
│   ├── DepositRequest.java
│   ├── WithdrawRequest.java
│   ├── TransferRequest.java
│   ├── LoanCalculationRequest.java
│   ├── AuthResponse.java
│   ├── UserResponse.java
│   ├── AccountResponse.java
│   ├── TransactionResponse.java
│   ├── LoanCalculationResponse.java
│   └── ApiResponse.java
├── repository/
│   ├── UserRepository.java
│   ├── AccountRepository.java
│   └── TransactionRepository.java
├── service/
│   ├── AuthService.java
│   ├── AccountService.java
│   ├── TransactionService.java
│   ├── LoanService.java
│   └── UserService.java
├── security/
│   ├── JwtTokenProvider.java
│   ├── JwtAuthenticationFilter.java
│   ├── SecurityConfig.java
│   └── CustomUserDetails.java
├── controller/
│   ├── AuthController.java
│   ├── AccountController.java
│   ├── TransactionController.java
│   ├── LoanController.java
│   └── AdminController.java
└── exception/
    ├── GlobalExceptionHandler.java
    ├── ResourceNotFoundException.java
    ├── BadRequestException.java
    ├── InsufficientBalanceException.java
    └── DuplicateResourceException.java
```

**Total: ~35 new files** + 2 modified files (`pom.xml`, `application.properties`)

---

## Open Questions

> [!IMPORTANT]
> **MySQL credentials**: What are your local MySQL username and password? (Default plan uses `root`/`root`)

> [!NOTE]
> **JWT Secret**: A placeholder secret key will be used. For production, this should be a secure, externalized secret.

---

## Verification Plan

### Automated Tests
1. `mvn compile` — verify all files compile without errors
2. `mvn spring-boot:run` — verify application starts and connects to MySQL

### Manual Verification (Postman)
1. **Register** → `POST /api/auth/register` → expect 201 with user data
2. **Login** → `POST /api/auth/login` → expect 200 with JWT token
3. **Create Account** → `POST /api/accounts` with JWT → expect 201
4. **Deposit** → `POST /api/transactions/deposit` → expect 200, balance updated
5. **Withdraw** → `POST /api/transactions/withdraw` → expect 200 or 400 (insufficient funds)
6. **Transfer** → `POST /api/transactions/transfer` → expect 200
7. **History** → `GET /api/transactions/history/{accountId}` → expect paginated list
8. **Admin** → `GET /api/admin/users` with ADMIN token → expect 200; with USER token → expect 403
9. **Loan EMI** → `POST /api/loans/calculate-emi` → expect correct calculation
