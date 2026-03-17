Rails.application.routes.draw do
  resources :meals
  
  # Catch-all 404
  match "*path", via: :all, to: ->(_) { [404, {}, ["Not Found"]] }
end

