package com.proyecto.restaurante.dto;

import java.time.LocalDate;

import com.proyecto.restaurante.model.enums.RolUsuario;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class RegistroEmpleadoDto {

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "Formato de correo inválido")
    private String correo;

    @NotBlank(message = "La contraseña es obligatoria")
    private String password;

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El teléfono es obligatorio")
    private String telefono;

    private LocalDate fechaNacimiento;

    @NotNull(message = "El rol es obligatorio (MESERO o CHEF)")
    private RolUsuario rol;

    @NotBlank(message = "La dirección del empleado es obligatoria")
    private String direccionEmpleado;

    @NotBlank(message = "La CURP es obligatoria")
    private String curp;

    @NotBlank(message = "El RFC es obligatorio")
    private String rfc;

    @NotBlank(message = "El horario laboral es obligatorio")
    @Pattern(regexp = "^(08:00-15:00|15:00-22:00)$", message = "El horario debe ser '08:00-15:00' o '15:00-22:00'")
    private String horarioLaboral;

    private String urlIdentification;
}