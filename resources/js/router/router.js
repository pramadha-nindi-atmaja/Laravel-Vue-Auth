import { createRouter, createWebHistory } from 'vue-router'
import axios from 'axios'

// Lazy-loaded components
const Login = () => import('../components/Login')
const Register = () => import('../components/Register')
const Dashboard = () => import('../components/Dashboard')
const Profile = () => import('../components/Profile')
const NotFound = () => import('../components/NotFound')

// Route configurations
const routes = [
    {
        path: '/',
        redirect: { name: 'dashboard' }
    },
    {
        path: '/register',
        name: 'register',
        component: Register,
        meta: { 
            guest: true,
            title: 'Register'
        }
    },
    {
        path: '/dashboard',
        name: 'dashboard',
        component: Dashboard,
        meta: { 
            requiresAuth: true,
            title: 'Dashboard'
        }
    },
    {
        path: '/profile',
        name: 'profile',
        component: Profile,
        meta: { 
            requiresAuth: true,
            title: 'Profile'
        }
    },
    {
        path: '/login',
        name: 'login',
        component: Login,
        meta: { 
            guest: true,
            title: 'Login'
        },
        // Preserve the redirect query parameter
        props: route => ({ redirect: route.query.redirect })
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: NotFound,
        meta: {
            title: '404 - Page Not Found'
        }
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    // Smooth scrolling behavior
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition
        } else {
            return { top: 0, behavior: 'smooth' }
        }
    }
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
    // Update page title
    document.title = `${to.meta.title || 'Home'} | Laravel Vue Auth`
    
    const token = localStorage.getItem('token')
    const isLoggedOut = !token
    
    try {
        // If token exists, verify it's still valid
        if (token) {
            try {
                // Set default axios auth header
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
                
                // Verify token validity
                await axios.get('api/user')
            } catch (error) {
                // Token is invalid or expired
                if (error.response?.status === 401) {
                    localStorage.removeItem('token')
                    return next({ 
                        name: 'login', 
                        query: { 
                            redirect: to.fullPath,
                            message: 'Your session has expired. Please log in again.'
                        }
                    })
                }
            }
        }

        // Handle guest routes (like login)
        if (to.matched.some(record => record.meta.guest)) {
            if (!isLoggedOut) {
                // User is logged in, redirect to dashboard
                return next({ name: 'dashboard' })
            }
            return next()
        }

        // Handle protected routes
        if (to.matched.some(record => record.meta.requiresAuth)) {
            if (isLoggedOut) {
                // User is not logged in, redirect to login
                return next({ 
                    name: 'login',
                    query: { 
                        redirect: to.fullPath,
                        message: 'Please log in to access this page.'
                    }
                })
            }
            return next()
        }

        // Routes with no specific requirements
        return next()

    } catch (error) {
        console.error('Navigation guard error:', error)
        return next({
            name: 'login',
            query: { 
                message: 'An error occurred. Please try again.'
            }
        })
    }
})

// Handle navigation errors
router.onError((error) => {
    console.error('Router error:', error)
    if (error.name === 'ChunkLoadError') {
        // Reload the page when a chunk fails to load
        window.location.reload()
    }
})

export default router;