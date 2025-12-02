import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/Home.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    }, 
    {
       path: '/about',
      name: 'about',
      component: () => import('../views/About.vue'),
    },   
  ],
  scrollBehavior(to, from, savedPosition) {
    console.log('导航滚动行为触发:', { to, from, savedPosition });
    if (performance.navigation.type === 1) { // 页面刷新
      return { top: 0 }; // 不使用 savedPosition，滚动到顶部
    }
    if (savedPosition) {
      return savedPosition; // 使用保存的滚动位置
    }
    
    return { top: 0 }; // 默认滚动到页面顶部
  },
})

export default router