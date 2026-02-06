<template>
  <div class="relative h-screen overflow-hidden" dir="rtl">
    <!-- Sidebar -->
    <div
      class="fixed top-0 right-0 h-full z-30 bg-neutral-100 transition-all duration-300 ease-in-out overflow-hidden"
      :class="[
        isMobile ? (sidebarOpen ? 'w-72' : 'w-0') : pinned || hovered ? 'w-72' : 'w-[100px]',
        hovered && !pinned ? 'shadow-xl' : '',
      ]"
      @mouseenter="!isMobile && (hovered = true)"
      @mouseleave="!isMobile && (hovered = false)"
    >
      <div
        class="h-full flex flex-col justify-between overflow-hidden transition-shadow duration-300 ease-in-out"
        :class="hovered && !pinned ? 'shadow-xl' : ''"
      >
        <!-- top section (logo + links) -->
        <div>
          <!-- Header inside sidebar -->
          <div class="flex items-center justify-between px-4 pt-5 mb-4">
            <img src="../../../assets/asa.png" alt="لوگو" class="h-10 w-20 mr-5 object-contain" />

            <!-- Pin Button -->
            <transition name="fade">
              <button
                v-if="!isMobile && (pinned || hovered)"
                @click="togglePin"
                class="absolute left-2 transition-transform duration-300"
                :class="pinned ? 'rotate-180' : 'rotate-0'"
              >
                <!-- آیکون پین -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  style="font-size: 22px"
                >
                  <g fill="rgb(var(--v-theme-on-surface))">
                    <path
                      fill-opacity=".6"
                      d="M12.53 5.333a1.333 1.333 0 00-1.886 0L4.92 11.057c-.52.52-.52 1.365 0 1.885l5.724 5.724a1.333 1.333 0 101.886-1.885l-3.84-3.839a1.333 1.333 0 010-1.885l3.838-3.839a1.332 1.332 0 000-1.885Z"
                    />
                    <path
                      fill-opacity=".38"
                      d="m17.31 5.333-5.723 5.724c-.52.52-.52 1.365 0 1.885l5.724 5.724a1.333 1.333 0 101.885-1.885l-3.838-3.839a1.333 1.333 0 010-1.885l3.838-3.839a1.333 1.333 0 00-1.885-1.885Z"
                    />
                  </g>
                </svg>
              </button>
            </transition>
          </div>

          <!-- Navigation -->
          <nav class="mt-4 space-y-1">
            <RouterLink
              v-for="(item, index) in links"
              :key="index"
              :to="item.to"
              class="flex items-center px-4 py-2 rounded-[10px] side-links"
              :class="{ 'bg-blue-500 text-white': route.path === item.to }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                class="flex-shrink-0"
              >
                <g fill="none" v-html="item.icon"></g>
              </svg>
              <span
                class="link-text-transition"
                :class="{
                  expanded: pinned || hovered || isMobile,
                  collapsed: !(pinned || hovered || isMobile),
                }"
              >
                {{ item.label }}
              </span>
            </RouterLink>
          </nav>
        </div>

        <!-- bottom section (Logout) -->
        <div class="px-4 pb-6">
          <button
            @click="logout"
            class="w-full py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition duration-500 flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 ml-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1m0-10V5m0 0H5a2 2 0 00-2 2v10a2 2 0 002 2h8"
              />
            </svg>
            <span
              class="link-text-transition"
              :class="{
                expanded: pinned || hovered || isMobile,
                collapsed: !(pinned || hovered || isMobile),
              }"
            >
              خروج از حساب
            </span>
          </button>
        </div>
      </div>
    </div>
    <!-- Overlay for mobile -->
    <div
      v-if="isMobile && sidebarOpen"
      class="fixed inset-0 bg-black opacity-50 z-20"
      @click="sidebarOpen = false"
    ></div>

    <!-- Main content -->
    <div class="flex flex-col min-h-screen relative z-10 bg-neutral-100">
      <!-- Header -->
      <header class="py-5 sticky top-0 z-10">
        <div
          class="mx-auto px-4 flex items-center justify-between"
          :class="!isMobile ? 'w-[40vw]' : ''"
        >
          <button @click="sidebarOpen = true" class="md:hidden text-blue-600 hover:text-blue-800">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </header>

      <!-- Content -->
      <main class="flex-1 py-6">
        <div class="container mx-auto px-4 text-right">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { logout } from '@/services/Auth'

const pinned = ref(false)
const hovered = ref(false)
const sidebarOpen = ref(false)
const isMobile = ref(false)
const route = useRoute()

const togglePin = () => {
  pinned.value = !pinned.value
}

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
  if (!isMobile.value) sidebarOpen.value = false
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkMobile)
})

const links = [
  {
    label: 'داشبورد',
    to: '/',
    icon: `<path fill="currentColor" fill-opacity="0.16" d="M8.4 15H5.6A1.6 1.6 0 0 0 4 16.6v2.8A1.6 1.6 0 0 0 5.6 21h2.8a1.6 1.6 0 0 0 1.6-1.6v-2.8A1.6 1.6 0 0 0 8.4 15m10-12h-2.8A1.6 1.6 0 0 0 14 4.6v2.8A1.6 1.6 0 0 0 15.6 9h2.8A1.6 1.6 0 0 0 20 7.4V4.6A1.6 1.6 0 0 0 18.4 3"/><path stroke="currentColor" stroke-linejoin="round" stroke-miterlimit="10" stroke-width="1.5" d="M8.4 3H5.6A1.6 1.6 0 0 0 4 4.6v4.8A1.6 1.6 0 0 0 5.6 11h2.8A1.6 1.6 0 0 0 10 9.4V4.6A1.6 1.6 0 0 0 8.4 3Zm0 12H5.6A1.6 1.6 0 0 0 4 16.6v2.8A1.6 1.6 0 0 0 5.6 21h2.8a1.6 1.6 0 0 0 1.6-1.6v-2.8A1.6 1.6 0 0 0 8.4 15Zm10-12h-2.8A1.6 1.6 0 0 0 14 4.6v2.8A1.6 1.6 0 0 0 15.6 9h2.8A1.6 1.6 0 0 0 20 7.4V4.6A1.6 1.6 0 0 0 18.4 3Zm0 10h-2.8a1.6 1.6 0 0 0-1.6 1.6v4.8a1.6 1.6 0 0 0 1.6 1.6h2.8a1.6 1.6 0 0 0 1.6-1.6v-4.8a1.6 1.6 0 0 0-1.6-1.6Z"/>,`,
  },
  {
    label: 'ثبت سوال',
    to: '/question',
    icon: `<path fill="currentColor" d="M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z"/>`,
  },
  {
    label: 'لیست نظرسنجی ها',
    to: '/survey-list',
    icon: ` <path fill="currentColor" d="M9 17H7v-7h2zm4 0h-2V7h2zm4 0h-2v-4h2zm2 2H5V5h14v14.1M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2"/>`,
  },
  {
    label: 'گزارشات',
    to: '#',
    icon: ` <path fill="currentColor" d="M9 17H7v-7h2zm4 0h-2V7h2zm4 0h-2v-4h2zm2 2H5V5h14v14.1M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2"/>`,
  },
  {
    label: 'مهمان ها',
    to: '#',
    icon: `<path fill="currentColor" d="M15 4H5v16h14V8h-4zM3 2.992C3 2.444 3.447 2 3.999 2H16l5 5v13.993A1 1 0 0 1 20.007 22H3.993A1 1 0 0 1 3 21.008zm9 8.508a2.5 2.5 0 1 1 0-5a2.5 2.5 0 0 1 0 5M7.527 17a4.5 4.5 0 0 1 8.946 0z"/>`,
  },
]
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Rubik&display=swap');

div {
  font-family: 'Rubik', sans-serif;
  font-optical-sizing: auto;
  font-style: normal;
}

.side-links {
  transition:
    background-color 0.5s,
    color 0.5s;
  margin: 20px;
  margin-top: 25px !important;
  align-items: center;
  font-size: 18px;
}

.side-links:hover {
  background-color: rgba(37, 100, 235, 0.144);
  color: black !important;
}

.link-text-transition {
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  transition:
    opacity 0.3s ease,
    width 0.3s ease,
    margin-right 0.3s ease;
  opacity: 0;
  width: 0;
  margin-right: 0;
  flex-shrink: 0;
}

.link-text-transition.expanded {
  opacity: 1;
  width: auto;
  margin-right: 0.75rem;
}

.link-text-transition.collapsed {
  opacity: 0;
  width: 0;
  margin-right: 0;
}
</style>
