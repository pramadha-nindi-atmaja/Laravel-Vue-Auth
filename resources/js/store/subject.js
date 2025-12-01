import axios from 'axios'

export default {
    namespaced: true,
    state: {
        subjects: [],
        currentSubject: null,
        loading: false,
        error: null,
        filters: {
            search: '',
            sortBy: 'name',
            sortOrder: 'asc'
        },
        pagination: {
            currentPage: 1,
            perPage: 10,
            total: 0
        }
    },
    mutations: {
        SET_SUBJECTS(state, data) {
            state.subjects = data
        },
        SET_CURRENT_SUBJECT(state, subject) {
            state.currentSubject = subject
        },
        SET_LOADING(state, status) {
            state.loading = status
        },
        SET_ERROR(state, error) {
            state.error = error
        },
        SET_FILTERS(state, filters) {
            state.filters = { ...state.filters, ...filters }
        },
        SET_PAGINATION(state, pagination) {
            state.pagination = { ...state.pagination, ...pagination }
        },
        ADD_SUBJECT(state, subject) {
            state.subjects.push(subject)
        },
        UPDATE_SUBJECT(state, updatedSubject) {
            const index = state.subjects.findIndex(s => s.id === updatedSubject.id)
            if (index !== -1) {
                state.subjects.splice(index, 1, updatedSubject)
            }
        },
        DELETE_SUBJECT(state, subjectId) {
            state.subjects = state.subjects.filter(s => s.id !== subjectId)
        }
    },
    actions: {
        async fetchSubjects({ commit, state }) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)

                const { currentPage, perPage } = state.pagination
                const { search, sortBy, sortOrder } = state.filters

                const response = await axios.get('api/subject', {
                    params: {
                        page: currentPage,
                        per_page: perPage,
                        search,
                        sort_by: sortBy,
                        sort_order: sortOrder
                    }
                })

                const { data, meta } = response.data
                commit('SET_SUBJECTS', data)
                commit('SET_PAGINATION', {
                    currentPage: meta.current_page,
                    perPage: meta.per_page,
                    total: meta.total
                })

                return data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to fetch subjects')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },

        async fetchSubjectById({ commit }, id) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)

                const response = await axios.get(`api/subject/${id}`)
                commit('SET_CURRENT_SUBJECT', response.data.data)
                return response.data.data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to fetch subject')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },

        async createSubject({ commit, dispatch }, subjectData) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)

                const response = await axios.post('api/subject', subjectData)
                commit('ADD_SUBJECT', response.data.data)
                
                // Refresh the list to get updated pagination
                await dispatch('fetchSubjects')
                
                return response.data.data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to create subject')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },

        async updateSubject({ commit }, { id, data }) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)

                const response = await axios.put(`api/subject/${id}`, data)
                commit('UPDATE_SUBJECT', response.data.data)
                return response.data.data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to update subject')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },

        async deleteSubject({ commit }, id) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)

                await axios.delete(`api/subject/${id}`)
                commit('DELETE_SUBJECT', id)
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to delete subject')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },

        setFilters({ commit, dispatch }, filters) {
            commit('SET_FILTERS', filters)
            commit('SET_PAGINATION', { currentPage: 1 }) // Reset to first page
            return dispatch('fetchSubjects')
        },

        setPagination({ commit, dispatch }, pagination) {
            commit('SET_PAGINATION', pagination)
            return dispatch('fetchSubjects')
        },

        clearError({ commit }) {
            commit('SET_ERROR', null)
        },

        async enrollInSubject({ commit }, subjectId) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)

                const response = await axios.post(`api/subject/${subjectId}/enroll`)
                return response.data.data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to enroll in subject')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        },

        async unenrollFromSubject({ commit }, subjectId) {
            try {
                commit('SET_LOADING', true)
                commit('SET_ERROR', null)

                const response = await axios.delete(`api/subject/${subjectId}/unenroll`)
                return response.data.data
            } catch (error) {
                commit('SET_ERROR', error.response?.data?.message || 'Failed to unenroll from subject')
                throw error
            } finally {
                commit('SET_LOADING', false)
            }
        }
    },
    getters: {
        getSubjects: state => state.subjects,
        getCurrentSubject: state => state.currentSubject,
        isLoading: state => state.loading,
        getError: state => state.error,
        getFilters: state => state.filters,
        getPagination: state => state.pagination,
        
        // Computed getters
        sortedSubjects: (state) => {
            const sorted = [...state.subjects]
            const { sortBy, sortOrder } = state.filters
            
            return sorted.sort((a, b) => {
                const modifier = sortOrder === 'asc' ? 1 : -1
                if (a[sortBy] < b[sortBy]) return -1 * modifier
                if (a[sortBy] > b[sortBy]) return 1 * modifier
                return 0
            })
        },
        
        filteredSubjects: (state, getters) => {
            const { search } = state.filters
            if (!search) return getters.sortedSubjects
            
            const searchLower = search.toLowerCase()
            return getters.sortedSubjects.filter(subject => 
                subject.name.toLowerCase().includes(searchLower) ||
                (subject.description && subject.description.toLowerCase().includes(searchLower))
            )
        },
        
        totalPages: state => Math.ceil(state.pagination.total / state.pagination.perPage),
        
        isEnrolled: (state) => (subjectId) => {
            // This will be implemented in the component since it requires user data
            return false
        }
    }
}