package com.ahmed.Hadidy.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Setter
@Getter
@NoArgsConstructor
public class UserRequest {

    @NotNull(message = "username should not be null")
    @NotBlank(message = "enter valid username")
    @Size(min = 3, max = 30, message = "username must be 3-30 characters")
    private String username ;

    @Size(min = 8, message = "password must be at least 8 characters")
    @NotBlank(message = "enter valid Pass")
    private String password ;

}
