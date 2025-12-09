

import Vuex from 'vuex'
import axios from 'axios'
import subject from './subject'

export default new Vuex.Store({
    state: {
        // Auth states
        user: null,
        token: localStorage.getItem('token') || null,
        isAuthenticated: !!localStorage.getItem('token'),
        
        // UI states
        loading: false,
        error: null,
        notifications: [],
        
        // App states
        darkMode: localStorage.getItem('darkMode') === 'true',
        sidebar: {
            isOpen: true,
            mini: false
        }
    },
    mutations: {
        SET_USER(state, user) {
            state.user = user
        },
        SET_TOKEN(state, token) {
            state.token = token
            state.isAuthenticated = !!token
            if (token) {
                localStorage.setItem('token', token)
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
            } else {
                localStorage.removeItem('token')
                delete axios.defaults.headers.common['Authorization']
            }
        },
        SET_LOADING(state, status) {
            state.loading = status
        },
        SET_ERROR(state, error) {
            state.error = error
        },
        ADD_NOTIFICATION(state, notification) {
            state.notifications.push({
                id: Date.now(),
                duration: 5000,
                ...notification
            })
        },
        REMOVE_NOTIFICATION(state, id) {
            state.notifications = state.notifications.filter(n => n.id !== id)
        },
        TOGGLE_DARK_MODE(state) {
            state.darkMode = !state.darkMode
            localStorage.setItem('darkMode', state.darkMode)
        },
        SET_SIDEBAR(state, { isOpen, mini }) {
            if (typeof isOpen !== 'undefined') state.sidebar.isOpen = isOpen
            if (typeof mini !== 'undefined') state.sidebar.mini = mini
        }
    },
    actions: {
        async login({ commit, dispatch }, credentials) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)
                
                const response = await axios.post('api/login', credentials)
                const { token, user } = response.data.data
                
                commit('SET_TOKEN', token)
                commit('SET_USER', user)
                
                dispatch('addNotification', {
                    type: 'success',
                    message: 'Welcome back!'
                })
                
                return response
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.error || 'Login failed')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },
        
        async logout({ commit }) {
            try {
                commit('SET_LOADING', true)
                await axios.post('api/logout')
            } catch (error) {
                console.error('Logout error:', error)
            } finally {
                commit('SET_TOKEN', null)
                commit('SET_USER', null)
                commit('SET_LOADING', false)
            }
        },
        
        async fetchUserProfile({ commit }) {
            try {
                commit('SET_LOADING', true)
                const response = await axios.get('api/user')
                commit('SET_USER', response.data)
                return response.data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to fetch user profile')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },
        
        async updateProfile({ commit }, profileData) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)
                
                const response = await axios.put('api/profile', profileData)
                commit('SET_USER', response.data.data)
                
                return response.data.data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to update profile')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },
        
        addNotification({ commit }, notification) {
            commit('ADD_NOTIFICATION', notification)
            if (notification.duration !== 0) {
                setTimeout(() => {
                    commit('REMOVE_NOTIFICATION', notification.id)
                }, notification.duration || 5000)
            }
        },
        
        clearError({ commit }) {
            commit('SET_ERROR', null)
        },
        
        toggleDarkMode({ commit }) {
            commit('TOGGLE_DARK_MODE')
        },
        
        setSidebar({ commit }, payload) {
            commit('SET_SIDEBAR', payload)
        }
    },
    getters: {
        isAuthenticated: state => state.isAuthenticated,
        currentUser: state => state.user,
        isLoading: state => state.loading,
        hasError: state => !!state.error,
        error: state => state.error,
        notifications: state => state.notifications,
        isDarkMode: state => state.darkMode,
        sidebarState: state => state.sidebar
    },
    modules: {
        subject
    }
})