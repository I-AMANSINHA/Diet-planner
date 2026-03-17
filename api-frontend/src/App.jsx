import { useState, useEffect } from 'react'
import axios from 'axios'
import { Plus, Edit, Trash2, Check, X } from 'lucide-react'

const API_BASE = 'http://localhost:4001'

function App() {
  const [meals, setMeals] = useState([])
  const [form, setForm] = useState({ name: '', calories: '', protein: '', carbs: '' })
  const [editingId, setEditingId] = useState(null)
  const [totalCalories, setTotalCalories] = useState(0)
  const dailyLimit = 2000

useEffect(() => {
  fetchMeals()
}, [])  // ← EMPTY ARRAY = RUN ONCE ON MOUNT

const fetchMeals = async () => {
  try {
    const res = await axios.get(`${API_BASE}/meals`)
    setMeals(Array.isArray(res.data) ? res.data : [])  // Ensure array
    setTotalCalories(res.data.reduce((sum, meal) => sum + parseInt(meal.calories || 0), 0))
  } catch (error) {
    console.log('Backend fetch failed, using empty list')
    setMeals([])  // Clear demo data
  }
}

 
  const saveMeal = async (e) => {
    e.preventDefault()
    if (!form.name || !form.calories) return

    const mealData = editingId 
      ? { ...form, id: editingId }
      : { ...form, id: Date.now() }

    try {
      if (editingId) {
        await axios.put(`${API_BASE}/meals/${editingId}`, mealData)
      } else {
        await axios.post(`${API_BASE}/meals`, mealData)
      }
    } catch (error) {
      // Local update for demo
      if (editingId) {
        setMeals(meals.map(m => m.id === editingId ? mealData : m))
      } else {
        setMeals([...meals, mealData])
      }
    }

    setForm({ name: '', calories: '', protein: '', carbs: '' })
    setEditingId(null)
    fetchMeals()
  }

  const deleteMeal = async (id) => {
    try {
      await axios.delete(`${API_BASE}/meals/${id}`)
    } catch (error) {
      // Local delete for demo
    }
    setMeals(meals.filter(m => m.id !== id))
    fetchMeals()
  }

  const editMeal = (meal) => {
    setForm({ name: meal.name, calories: meal.calories, protein: meal.protein || '', carbs: meal.carbs || '' })
    setEditingId(meal.id)
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-green-500 to-blue-600 bg-clip-text text-transparent mb-4">
            🍎 Diet Planner
          </h1>
          <p className="text-xl text-gray-600">Track your meals and stay on target</p>
        </div>

        {/* Stats Card */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
            <div className="text-3xl font-bold text-gray-900">{totalCalories}</div>
            <div className="text-sm font-medium text-gray-500">Calories Today</div>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-gradient-to-r from-green-400 to-blue-500 h-4 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((totalCalories / dailyLimit) * 100, 100)}%` }}
              ></div>
            </div>
            <div className="text-sm font-medium text-gray-500 mt-2">{dailyLimit} cal limit</div>
          </div>
          <div className={`p-8 rounded-3xl shadow-xl border-4 transition-all duration-300 ${
            totalCalories > dailyLimit ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'
          }`}>
            <div className={`text-2xl font-bold ${
              totalCalories > dailyLimit ? 'text-red-600' : 'text-green-600'
            }`}>
              {totalCalories > dailyLimit ? '⚠️ Over Limit' : '✅ On Track'}
            </div>
          </div>
        </div>

        {/* Add/Edit Form */}
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            {editingId ? 'Edit Meal' : 'Add New Meal'} 
            <Plus className="ml-2 w-6 h-6 text-green-500" />
          </h2>
          
          <form onSubmit={saveMeal} className="grid md:grid-cols-2 gap-6">
            <input
              type="text"
              placeholder="Meal name (e.g. Grilled Chicken)"
              value={form.name}
              onChange={(e) => setForm({...form, name: e.target.value})}
              className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-200 focus:border-blue-400 transition-all duration-200 text-lg"
              required
            />
            <input
              type="number"
              placeholder="Calories"
              value={form.calories}
              onChange={(e) => setForm({...form, calories: e.target.value})}
              className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-200 focus:border-blue-400 transition-all duration-200 text-lg"
              required
            />
            <input
              type="number"
              placeholder="Protein (g)"
              value={form.protein}
              onChange={(e) => setForm({...form, protein: e.target.value})}
              className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-200 focus:border-blue-400 transition-all duration-200 text-lg"
            />
            <input
              type="number"
              placeholder="Carbs (g)"
              value={form.carbs}
              onChange={(e) => setForm({...form, carbs: e.target.value})}
              className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-200 focus:border-blue-400 transition-all duration-200 text-lg"
            />
            
            <div className="md:col-span-2 flex gap-4">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-4 px-8 rounded-2xl font-bold text-lg shadow-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center gap-2"
              >
                {editingId ? 'Update Meal' : 'Add Meal'}
                <Check className="w-5 h-5" />
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setForm({ name: '', calories: '', protein: '', carbs: '' }) }}
                  className="px-8 py-4 bg-gray-200 text-gray-700 rounded-2xl font-bold text-lg hover:bg-gray-300 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  Cancel
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Meals List */}
        <div className="space-y-4">
          {meals.map((meal) => (
            <div key={meal.id} className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-200">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold text-gray-900">{meal.name}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => editMeal(meal)}
                    className="p-3 bg-blue-100 text-blue-700 rounded-2xl hover:bg-blue-200 transition-all duration-200"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => deleteMeal(meal.id)}
                    className="p-3 bg-red-100 text-red-700 rounded-2xl hover:bg-red-200 transition-all duration-200"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-6 text-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-500 rounded-2xl flex items-center justify-center">
                    <span className="font-bold text-white text-xl">{meal.calories}</span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-700">Calories</div>
                  </div>
                </div>
                {meal.protein && (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-500 rounded-2xl flex items-center justify-center">
                      <span className="font-bold text-white">{meal.protein}g</span>
                    </div>
                    <div className="font-semibold text-gray-700">Protein</div>
                  </div>
                )}
                {meal.carbs && (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-500 rounded-2xl flex items-center justify-center">
                      <span className="font-bold text-white">{meal.carbs}g</span>
                    </div>
                    <div className="font-semibold text-gray-700">Carbs</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {meals.length === 0 && (
          <div className="text-center py-24">
            <div className="w-32 h-32 bg-gray-100 rounded-3xl mx-auto mb-8 flex items-center justify-center">
              <Plus className="w-16 h-16 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-600 mb-2">No meals yet</h3>
            <p className="text-gray-500 mb-8">Add your first meal to get started!</p>
            <button
              onClick={() => setForm({ name: '', calories: '', protein: '', carbs: '' })}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white px-12 py-4 rounded-2xl font-bold text-lg shadow-xl hover:from-green-600 hover:to-green-700 transition-all duration-200"
            >
              Add First Meal
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

