package com.ahmed.Hadidy.diet.dto;

import com.ahmed.Hadidy.diet.entity.DietPlan;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class DietPlanResponse {

    private Long id;

    private String title;

    private String description;

    private Integer mealsCount;

    public DietPlanResponse(DietPlan d) {
        this.id = d.getId();
        this.title = d.getTitle();
        this.description = d.getDescription();
        this.mealsCount = d.getMeal() == null ? 0 : d.getMeal().size();
    }

}
