import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/pages/admin/layout/Layout.vue'
// import Form from '@/pages/admin/vote/Form.vue'
// import Table from '@/pages/admin/hotels/Table.vue'
import Question from '@/pages/admin/vote/Question.vue'
import UserVote from '@/pages/user/User-vote.vue'
import Login from '@/pages/admin/Login.vue'
import SurveyList from '@/pages/admin/vote/SurveyList.vue'

const routes = [
  {
    path: '/survey/:id',
    component: UserVote,
  },
  {
    path: '/login',
    component: Login,
  },
  {
    path: '/',
    redirect: () => ({ name: 'Question' }),
    component: Layout,
    meta: { requiresAuth: true }, // ⬅️ اینجا
    children: [
      {
        path: 'question',
        name: 'Question',
        component: Question,
        meta: { requiresAuth: true }, // ⬅️ و اینجا
      },
      {
        path: 'survey-list',
        name: 'Survey-list',
        component: SurveyList,
        meta: { requiresAuth: true }, // ⬅️ و اینجا
      },
    ],
  },
]


const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  if (!to.meta.requiresAuth) {
    return next()
  }

  const raw = localStorage.getItem('authData')
  if (!raw) {
    return next('/login')
  }

  try {
    const authData = JSON.parse(raw)
    if (!authData.token || !authData.expiresAt || Date.now() > authData.expiresAt) {
      localStorage.removeItem('authData')  // پاک کردن داده‌های منقضی شده
      return next('/login')
    }

    next()
  } catch (e) {
    localStorage.removeItem('authData')
    next('/login')
  }
})


export default router
