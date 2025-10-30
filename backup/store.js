import Vuex from "vuex";
import subject from "./subject";

export default new Vuex.Store({
    state: {
        subjects: [],
        loading: false,
        error: null
    },
    mutations: {
        SET_SUBJECTS(state, data) {
            state.subjects = data;
        },
        SET_LOADING(state, status) {
            state.loading = status;
        },
        SET_ERROR(state, error) {
            state.error = error;
        }
    },
    actions: {
        async fetchSubjects({ commit }) {
            try {
                commit('SET_LOADING', true);
                const response = await axios.get("api/subject");
                commit('SET_SUBJECTS', response.data.data);
                commit('SET_ERROR', null);
            } catch (error) {
                console.error("Error fetching subjects:", error);
                commit('SET_ERROR', error.message || 'Failed to fetch subjects');
            } finally {
                commit('SET_LOADING', false);
            }
        }
    },
    getters: {
        getSubjects: state => state.subjects,
        isLoading: state => state.loading,
        getError: state => state.error
    },
    modules: {
        subject,
    },
});
