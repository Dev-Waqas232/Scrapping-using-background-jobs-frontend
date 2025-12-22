<script setup lang="ts">
import { ref, onMounted, computed, onBeforeMount } from 'vue'
import { useToast } from 'vue-toastification'
import { getAllDocs } from '../services/docs'
import { AxiosError } from 'axios'
import AddDocModal from '../components/AddDocModal.vue'
import type { Doc, Status, Url } from '../types'
import socket from '../services/socket'
import { getUrls } from '../services/urls'

const toast = useToast()
const docs = ref<Doc[]>([])
const urls = ref<Url[]>([])
const filterType = ref<'docs' | 'urls'>('docs')
const isLoading = ref(false)
const showAddModal = ref(false)

const filteredDocs = computed(() => {
  if (filterType.value === 'docs') {
    return docs.value
  } else {
    return urls.value
  }
})

const fetchDocs = async () => {
  try {
    isLoading.value = true
    const response = await getAllDocs()
    const data = response.data?.data || response.data || []
    docs.value = Array.isArray(data) ? data : []
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      toast.error(error.response?.data?.message ?? "Failed to fetch documents")
    } else {
      toast.error("Failed to fetch documents")
    }
  } finally {
    isLoading.value = false
  }
}

const fetchUrls = async () => {
  try {
    isLoading.value = true
    const response = await getUrls()
    const data = response.data?.data || response.data || []
    urls.value = Array.isArray(data) ? data : []
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      toast.error(error.response?.data?.message ?? "Failed to fetch URLs")
    } else {
      toast.error("Failed to fetch URLs")
    }
  } finally {
    isLoading.value = false
  }
}


const handleAddSuccess = () => {
  if (filterType.value === "docs") {
    fetchDocs()
  } else {
    fetchUrls()
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  socket.on("job-update", (data: { docId: string, status: Status }) => {
    const docIndex = docs.value.findIndex(d => d.id === data.docId)
    if (docIndex !== -1) {
      docs.value[docIndex]!.status = data.status
    }

    const urlIndex = urls.value.findIndex(u => u.id === data.docId)
    if (urlIndex !== -1) {
      urls.value[urlIndex]!.status = data.status
    }
  })
})

onBeforeMount(() => {
  socket.off("job-update")
})

onMounted(() => {
  filterType.value === "docs" ? fetchDocs() : fetchUrls()
})

const setFilter = (type: 'docs' | 'urls') => {
  if (filterType.value !== type) {
    filterType.value = type
    if (type === 'docs') {
      fetchDocs()
    } else {
      fetchUrls()
    }
  }
}

</script>

<template>
  <div class="min-h-screen flex flex-col"
    style="background: radial-gradient(ellipse at center, #0d1514 0%, #080d0c 45%, #050706 100%);">
    <!-- Header -->
    <div class="border-b border-gray-800/50 bg-gray-900/30 backdrop-blur-sm">
      <div class="max-w-7xl mx-auto px-6 py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1
              class="text-3xl font-bold bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600 bg-clip-text text-transparent mb-2">
              {{ filterType === 'docs' ? 'Documents' : 'URLs' }}
            </h1>
            <p class="text-gray-400 text-sm">{{ filteredDocs.length }} {{ filterType === 'docs' ? 'document' : 'URL'
            }}{{ filteredDocs.length !== 1 ? 's' : '' }}</p>
          </div>
          <button @click="showAddModal = true"
            class="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-full px-6 py-3 font-medium transition-all duration-300 shadow-lg hover:shadow-orange-500/50 flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Add New
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto w-full px-6 py-4">
      <div class="flex items-center gap-3">
        <span class="text-gray-400 text-sm font-medium">Filter:</span>
        <div class="flex gap-2">
          <button @click="setFilter('docs')" :class="[
            'px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
            filterType === 'docs'
              ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
              : 'text-gray-500 hover:text-gray-300 border border-gray-700/50 hover:border-gray-600'
          ]">
            Docs
          </button>
          <button @click="setFilter('urls')" :class="[
            'px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
            filterType === 'urls'
              ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
              : 'text-gray-500 hover:text-gray-300 border border-gray-700/50 hover:border-gray-600'
          ]">
            URLs
          </button>
        </div>
      </div>
    </div>

    <div class="flex-1 max-w-7xl mx-auto w-full px-6 pb-8">
      <div v-if="isLoading" class="flex items-center justify-center py-20">
        <div class="text-center">
          <svg class="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
            </path>
          </svg>
          <p class="text-gray-400">Loading {{ filterType === 'docs' ? 'documents' : 'URLs' }}...</p>
        </div>
      </div>

      <div v-else-if="filteredDocs.length === 0" class="flex items-center justify-center pt-20">
        <div class="text-center">
          <svg v-if="filterType === 'docs'" class="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <svg v-else class="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor"
            viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <p class="text-gray-400 text-lg mb-2">No {{ filterType === 'docs' ? 'documents' : 'URLs' }} found</p>
          <button @click="showAddModal = true"
            class="text-orange-500 hover:text-orange-400 transition-colors font-medium">
            Add your first {{ filterType === 'docs' ? 'document' : 'URL' }}
          </button>
        </div>
      </div>

      <div v-else class="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-900/50 border-b border-gray-700/50">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {{ filterType === 'docs' ? 'File Name' : 'URL' }}
                </th>
                <th class="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-center">
                  Status</th>

                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Last
                  Updated
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-700/30">
              <tr v-for="item in filteredDocs" :key="item.id"
                class="hover:bg-gray-700/30 transition-colors duration-150 group">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center flex-shrink-0">
                      <svg v-if="filterType === 'docs'" class="w-5 h-5 text-orange-500" fill="none"
                        stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <svg v-else class="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div
                        class="text-sm font-medium text-white group-hover:text-orange-400 transition-colors break-all">
                        {{ filterType === 'docs' ? (item as Doc).original_file_name || 'Untitled' : (item as
                          Url).original_link }}
                      </div>
                      <div
                        v-if="filterType === 'docs' && (item as Doc).modified_file_name && (item as Doc).modified_file_name !== (item as Doc).original_file_name"
                        class="text-xs text-gray-500 truncate mt-1">
                        {{ (item as Doc).modified_file_name }}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-center">
                  <span :class="[
                    'px-3 py-1 text-xs font-medium rounded-full',
                    item.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                      item.status === 'processing' ? 'bg-orange-500/20 text-orange-400' :
                        item.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                          'bg-gray-500/20 text-gray-400'
                  ]">
                    {{ item.status }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                  {{ formatDate(item.updated_at) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <AddDocModal :show="showAddModal" @close="showAddModal = false" @success="handleAddSuccess" />
  </div>
</template>
