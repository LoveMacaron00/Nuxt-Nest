<template>
  <v-container max-width="800" class="py-8">
    <div class="d-flex justify-space-between align-center mb-6">
      <h1 class="text-h4 font-weight-bold">รายการสิ่งที่ต้องทำ (Todo List)</h1>
      <v-btn to="/calendar" color="secondary" prepend-icon="mdi-calendar">
        ปฏิทิน (Calendar)
      </v-btn>
    </div>

    <v-alert v-if="!authStore.user" type="warning" variant="tonal" class="mb-4">
      กรุณา <router-link to="/login">เข้าสู่ระบบ</router-link> เพื่อจัดการ Todo List ของคุณ
    </v-alert>

    <template v-else>
      <!-- Add Todo Form -->
      <v-card elevation="2" class="mb-6 pa-4">
        <v-form @submit.prevent="handleAddTodo">
          <v-row>
            <v-col cols="12" sm="8">
              <v-text-field
                v-model="newTodoTitle"
                label="เพิ่มสิ่งที่ต้องทำใหม่..."
                variant="outlined"
                hide-details
                clearable
                prepend-inner-icon="mdi-plus"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="newTodoDate"
                label="วันที่เป้าหมาย"
                type="date"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="3">
              <v-text-field
                v-model="newTodoTime"
                label="เวลา (ไม่บังคับ)"
                type="time"
                variant="outlined"
                hide-details
                clearable
                prepend-inner-icon="mdi-clock-outline"
              ></v-text-field>
            </v-col>
          </v-row>
          <div class="mt-4 text-right">
       <v-btn
  color="secondary"
  variant="elevated"
  type="submit"
  :disabled="!newTodoTitle.trim()"
  :loading="isSubmitting"
>
  <span style="color: white !important">เพิ่มรายการ</span>
</v-btn>
          </div>
        </v-form>
      </v-card>

      <!-- Loading State -->
      <div v-if="todoStore.loading" class="text-center py-8">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
      </div>

      <!-- Error State -->
      <v-alert v-else-if="todoStore.error" type="error" variant="tonal" class="mb-4" closable>
        {{ todoStore.error }}
      </v-alert>

      <!-- Todo List -->
      <v-card v-else elevation="2">

        <!-- Bulk Action Toolbar -->
        <v-toolbar
          v-if="todoStore.todos.length > 0"
          density="compact"
          color="grey-lighten-4"
          flat
        >
          <v-checkbox
            :model-value="isAllSelected"
            :indeterminate="isIndeterminate"
            label="เลือกทั้งหมด"
            hide-details
            density="compact"
            class="ml-2"
            @click="toggleSelectAll"
          ></v-checkbox>
          <v-spacer></v-spacer>
          <v-fade-transition>
            <v-btn
              v-if="selectedIds.length > 0"
              color="error"
              variant="flat"
              size="small"
              prepend-icon="mdi-delete-sweep"
              class="mr-2"
              :loading="isBulkDeleting"
              @click="handleBulkDelete"
              style = "color: white"
            >
              ลบที่เลือก ({{ selectedIds.length }})
            </v-btn>
          </v-fade-transition>
        </v-toolbar>

        <v-divider v-if="todoStore.todos.length > 0"></v-divider>

        <v-list v-if="todoStore.todos.length > 0">
          <v-list-item
            v-for="todo in todoStore.todos"
            :key="todo.id"
            :class="{ 'text-decoration-line-through text-medium-emphasis': todo.isCompleted }"
          >
            <template v-slot:prepend>
              <v-checkbox
                v-model="selectedIds"
                :value="todo.id"
                hide-details
                density="compact"
                class="ml-2 mr-3"
              ></v-checkbox>
            </template>

            <v-list-item-title
              class="text-body-1"
              :style="{ cursor: selectedIds.length === 0 ? 'pointer' : 'default' }"
              @click="selectedIds.length === 0 && handleToggle(todo.id, !todo.isCompleted)"
            >
              {{ todo.title }}
            </v-list-item-title>

            <v-list-item-subtitle v-if="todo.dueDate" class="text-caption mt-1 text-primary">
              <v-icon size="small" class="mr-1">mdi-calendar-clock</v-icon>
              {{ formatDate(todo.dueDate) }}
              <span v-if="todo.dueTime" class="ml-2">
                <v-icon size="small" class="mr-1">mdi-clock</v-icon>
                {{ formatTime(todo.dueTime) }}
              </span>
            </v-list-item-subtitle>

            <template v-slot:append>
              <v-btn
                icon="mdi-delete"
                color="error"
                variant="text"
                size="small"
                :disabled="selectedIds.length > 0"
                @click="handleDelete(todo.id)"
              ></v-btn>
            </template>
          </v-list-item>
        </v-list>

        <!-- Empty State -->
        <div v-else class="text-center py-10 text-medium-emphasis">
          <v-icon size="64" color="grey-lighten-2" class="mb-4">mdi-clipboard-text-outline</v-icon>
          <p class="text-h6">ยังไม่มีรายการสิ่งที่ต้องทำ</p>
          <p class="text-body-2">เพิ่มรายการใหม่ด้านบนเพื่อเริ่มต้นใช้งาน</p>
        </div>
      </v-card>
    </template>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '~/stores/useAuthStore'
import { useTodoStore } from '~/stores/useTodoStore'

const authStore = useAuthStore()
const todoStore = useTodoStore()

// --- Form State ---
const newTodoTitle = ref<string>('')
const newTodoDate = ref<string>('')
const newTodoTime = ref<string>('')
const isSubmitting = ref<boolean>(false)

// --- Bulk Select State ---
const selectedIds = ref<number[]>([])
const isBulkDeleting = ref<boolean>(false)

// --- Computed ---
const isAllSelected = computed<boolean>(() =>
  todoStore.todos.length > 0 &&
  selectedIds.value.length === todoStore.todos.length
)

const isIndeterminate = computed<boolean>(() =>
  selectedIds.value.length > 0 &&
  selectedIds.value.length < todoStore.todos.length
)

// --- Lifecycle ---
onMounted(() => {
  if (authStore.user) todoStore.fetchTodos()
})

watch(() => authStore.user, (newUser) => {
  if (newUser) {
    todoStore.fetchTodos()
  } else {
    todoStore.todos = []
    selectedIds.value = []
  }
})

// --- Methods ---
function toggleSelectAll(): void {
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = todoStore.todos.map(t => t.id)
  }
}

async function handleAddTodo(): Promise<void> {
  if (!newTodoTitle.value.trim()) return

  isSubmitting.value = true
  try {
    await todoStore.createTodo({
      title: newTodoTitle.value.trim(),
      dueDate: newTodoDate.value || undefined,
      dueTime: newTodoTime.value || undefined
    })
    newTodoTitle.value = ''
    newTodoDate.value = ''
    newTodoTime.value = ''
  } finally {
    isSubmitting.value = false
  }
}

async function handleToggle(id: number, isCompleted: boolean): Promise<void> {
  try {
    await todoStore.toggleTodo(id, isCompleted)
  } catch (err) {
    console.error('Failed to toggle todo', err)
  }
}

async function handleDelete(id: number): Promise<void> {
  if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?')) return
  try {
    await todoStore.deleteTodo(id)
  } catch (err) {
    console.error('Failed to delete todo', err)
  }
}

async function handleBulkDelete(): Promise<void> {
  if (!confirm(`ยืนยันการลบทั้งหมด ${selectedIds.value.length} รายการ?`)) return

  isBulkDeleting.value = true
  try {
    await Promise.all(selectedIds.value.map(id => todoStore.deleteTodo(id)))
    selectedIds.value = []
  } catch (err) {
    console.error('Bulk delete failed', err)
  } finally {
    isBulkDeleting.value = false
  }
}

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length !== 3) return ''
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
}

function formatTime(timeStr: string): string {
  if (!timeStr) return ''
  const [hours = '0', minutes = '00'] = timeStr.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'น.' : '.'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${minutes} ${ampm}`
}
</script>