import { createRouter, createWebHistory } from 'vue-router'
import DocsList from '../views/DocsList.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'docs',
      component: DocsList
    }
  ]
})

export default router

