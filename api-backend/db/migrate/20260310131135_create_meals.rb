class CreateMeals < ActiveRecord::Migration[7.1]
  def change
    create_table :meals do |t|
      t.string :name
      t.integer :calories
      t.integer :protein
      t.integer :carbs

      t.timestamps
    end
  end
end
