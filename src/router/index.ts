import HomeView from '@/views/HomeView.vue'
import EducationSystemView from '@/views/EducationSystemView.vue'
import { createRouter, createWebHistory } from 'vue-router'

const route = [
    {
        name: 'index',
        path: '/',
        redirect: '/education-system'
    },
    {
        name: 'home',
        path: '/home',
        component: HomeView
    },
    {
        name: 'education-system',
        path: '/education-system',
        component: EducationSystemView
    }
]
const router = createRouter({
    routes: route,
    history: createWebHistory()
})
export default router
