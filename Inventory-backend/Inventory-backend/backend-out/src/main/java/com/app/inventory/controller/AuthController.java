package com.app.inventory.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.app.inventory.entity.Admin;
import com.app.inventory.entity.Customer;
import com.app.inventory.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api")
public class AuthController {

	public record CustomerRegisterRequest(@NotBlank String name, @NotBlank @Email String email, String phone,
			@NotBlank @Size(min = 6) String password) {
	}

	public record CustomerLoginRequest(@NotBlank String email, @NotBlank String password) {
	}

	public record AdminLoginRequest(@NotBlank String username, @NotBlank String password) {
	}

	public record AdminRegisterRequest(@NotBlank String name, @NotBlank String username,
			@NotBlank @Size(min = 6) String password) {
	}

	private final AuthService service;

	public AuthController(AuthService service) {
		this.service = service;
	}

	/* ---------- Customer ---------- */

	@PostMapping("/auth/customer/register")
	public ResponseEntity<Map<String, Object>> registerCustomer(@Valid @RequestBody CustomerRegisterRequest r) {
		Customer c = service.registerCustomer(r.name(), r.email(), r.phone(), r.password());
		return ResponseEntity.status(201).body(Map.of("id", c.getId(), "name", c.getName(), "email", c.getEmail()));
	}

	@PostMapping("/auth/customer/login")
	public Map<String, Object> loginCustomer(@Valid @RequestBody CustomerLoginRequest r, HttpServletRequest req,
			HttpServletResponse res) {
		Customer c = service.loginCustomer(r.email(), r.password());
		startSession(c.getEmail(), "ROLE_CUSTOMER", req, res);
		return Map.of("id", c.getId(), "name", c.getName(), "role", "CUSTOMER");
	}

	/* ---------- Admin ---------- */

	@PostMapping("/auth/admin/login")
	public Map<String, Object> loginAdmin(@Valid @RequestBody AdminLoginRequest r, HttpServletRequest req,
			HttpServletResponse res) {
		Admin a = service.loginAdmin(r.username(), r.password());
		startSession(a.getUsername(), "ROLE_ADMIN", req, res);
		return Map.of("id", a.getId(), "name", a.getName(), "role", "ADMIN");
	}

	/** Only a logged-in admin can create another admin (see SecurityConfig). */
	@PostMapping("/admin/register")
	public ResponseEntity<Map<String, Object>> registerAdmin(@Valid @RequestBody AdminRegisterRequest r) {
		Admin a = service.registerAdmin(r.name(), r.username(), r.password());
		return ResponseEntity.status(201)
				.body(Map.of("id", a.getId(), "name", a.getName(), "username", a.getUsername()));
	}

	/* ---------- Session ---------- */

	@GetMapping("/auth/me")
	public ResponseEntity<Map<String, String>> me() {
		Authentication a = SecurityContextHolder.getContext().getAuthentication();
		if (a == null || a instanceof AnonymousAuthenticationToken || !a.isAuthenticated())
			return ResponseEntity.status(401).body(Map.of("error", "Not logged in"));
		String role = a.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
		return ResponseEntity.ok(Map.of("name", a.getName(), "role", role));
	}

	@PostMapping("/auth/logout")
	public Map<String, String> logout(HttpServletRequest req) {
		if (req.getSession(false) != null)
			req.getSession(false).invalidate();
		SecurityContextHolder.clearContext();
		return Map.of("message", "Logged out");
	}

	private void startSession(String principal, String role, HttpServletRequest req, HttpServletResponse res) {
		if (req.getSession(false) != null)
			req.changeSessionId();
		Authentication auth = new UsernamePasswordAuthenticationToken(principal, null,
				List.of(new SimpleGrantedAuthority(role)));
		SecurityContext ctx = SecurityContextHolder.createEmptyContext();
		ctx.setAuthentication(auth);
		SecurityContextHolder.setContext(ctx);
		new HttpSessionSecurityContextRepository().saveContext(ctx, req, res);
	}
}
