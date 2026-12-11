package com.ahmed.Hadidy.workoutDay.dto;

import com.ahmed.Hadidy.workoutDay.entity.WorkoutDay;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class WorkoutDayResponse {

    private Long id;

    private String name;

    private Integer totalExercises;

    private Integer totalRepeat;

    private Double expectedTime;

    private String description;

    private String image;

    private Long workoutPlanId;

    private Integer exercisesCount;

    public WorkoutDayResponse(WorkoutDay d) {

        this.id = d.getId();
        this.name = d.getName();
        this.description = d.getDescription();
        this.totalExercises = d.getTotalExercises();
        this.totalRepeat = d.getTotalRepeat();
        this.expectedTime = d.getExpectedTime();
        this.image = d.getImage();
        this.workoutPlanId = d.getWorkoutPlan().getId();
        this.exercisesCount = d.getExercises() == null ? 0 : d.getExercises().size();
    }

}
