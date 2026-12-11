package com.ahmed.Hadidy.auth;

import com.ahmed.Hadidy.auth.dto.AuthResponse;
import com.ahmed.Hadidy.auth.dto.LoginRequest;
import com.ahmed.Hadidy.security.jwt.JwtUtil;
import com.ahmed.Hadidy.user.dto.UserRequest;
import com.ahmed.Hadidy.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    @PostMapping(value = "/register", version = "1.0")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody UserRequest request) {
        userService.registerUser(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(authenticate(request.getUsername(), request.getPassword()));
    }

    @PostMapping(value = "/login", version = "1.0")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authenticate(request.username(), request.password()));
    }

    private AuthResponse authenticate(String username, String password) {
        Authentication auth = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(username, password));
        return new AuthResponse(jwtUtil.generateJwt(auth), "Bearer", auth.getName(), jwtUtil.getExpirationMs());
    }
}
