class MealsController < ApplicationController
  def index
    render json: Meal.all
  end

  def create
    meal = Meal.new(meal_params)
    if meal.save
      render json: meal, status: :created
    else
      render json: meal.errors, status: :unprocessable_entity
    end
  end

  def destroy
    meal = Meal.find(params[:id])
    meal.destroy
    head :no_content
  end

  private
  def meal_params
    params.require(:meal).permit(:name, :calories, :protein, :carbs)
  end
end


