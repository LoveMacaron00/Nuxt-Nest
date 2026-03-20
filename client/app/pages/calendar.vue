<template>
  <v-container max-width="1000" class="py-8">
    <div class="d-flex justify-space-between align-center mb-6">
      <h1 class="text-h4 font-weight-bold">ปฏิทิน (Calendar)</h1>
      <v-btn to="/todos" color="secondary" prepend-icon="mdi-format-list-bulleted">
        รายการ (List)
      </v-btn>
    </div>

    <v-alert v-if="!authStore.user" type="warning" variant="tonal" class="mb-4">
      กรุณา <router-link to="/login">เข้าสู่ระบบ</router-link> เพื่อดูปฏิทิน Todo ของคุณ
    </v-alert>

    <template v-else>
      <v-card elevation="2" class="mb-6 pa-4">
        <div class="d-flex justify-space-between align-center">
          <v-btn icon="mdi-chevron-left" variant="text" @click="changeMonth(-1)"></v-btn>
          <h2 class="text-h5 font-weight-bold">{{ monthName }} {{ currentYear }}</h2>
          <v-btn icon="mdi-chevron-right" variant="text" @click="changeMonth(1)"></v-btn>
        </div>
      </v-card>

      <div v-if="todoStore.loading" class="text-center py-8">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
      </div>

      <v-card v-else elevation="2">
        <v-row no-gutters class="text-center text-white bg-secondary font-weight-bold">
          <v-col v-for="day in dayNames" :key="day" class="py-2 border">
            {{ day }}
          </v-col>
        </v-row>

        <div v-for="(week, weekIndex) in calendarWeeks" :key="weekIndex" class="d-flex" style="min-height: 120px;">
          <div
            v-for="(day, dayIndex) in week"
            :key="dayIndex"
            class="border pa-1 calendar-day"
            :class="{
              'bg-grey-lighten-4': !day.isCurrentMonth,
              'bg-white': day.isCurrentMonth,
              'bg-purple-lighten-5': isToday(day.date),
              'selected-day': isSelected(day.dateStr)
            }"
            style="flex: 1; min-width: 0;"
            @click="selectDate(day.dateStr)"
          >
            <div class="d-flex justify-space-between align-center mb-1">
              <span
                class="text-caption font-weight-bold"
                :class="{ 'text-secondary': isToday(day.date), 'text-grey': !day.isCurrentMonth }"
              >
                {{ day.dayNumber }}
              </span>
              <v-chip v-if="getTodosForDate(day.dateStr).length > 0" size="x-small" color="secondary">
                {{ getTodosForDate(day.dateStr).length }}
              </v-chip>
            </div>

            <div class="todo-stack">
              <div
                v-for="todo in getTodosForDate(day.dateStr).slice(0, 2)"
                :key="todo.id"
                class="todo-item-mini"
                :class="{ 'completed': todo.isCompleted }"
              >
                <span class="text-truncate">{{ todo.title }}</span>
                <span v-if="todo.dueTime" class="todo-time">{{ formatTime(todo.dueTime) }}</span>
              </div>
              <div v-if="getTodosForDate(day.dateStr).length > 2" class="text-tiny text-center text-grey">
                +{{ getTodosForDate(day.dateStr).length - 2 }} more
              </div>
            </div>
          </div>
        </div>
      </v-card>

      <v-dialog v-model="dialogVisible" max-width="500" scrollable>
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center bg-secondary text-white">
            <span class="text-subtitle-1">{{ formatDate(selectedDateStr) }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="dialogVisible = false"></v-btn>
          </v-card-title>

          <v-toolbar v-if="selectedDateTodos.length > 0" density="compact" color="grey-lighten-4" flat>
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
            <v-btn
              v-if="selectedTodoIds.length > 0"
              color="error"
              variant="flat"
              size="small"
              prepend-icon="mdi-delete-sweep"
              class="mr-2"
              style="color: white"
              @click="handleBulkDelete"
            >
              ลบ ({{ selectedTodoIds.length }})
            </v-btn>
          </v-toolbar>

          <v-card-text class="pa-0" style="max-height: 400px;">
            <div v-if="selectedDateTodos.length === 0" class="text-center py-10">
              <v-icon size="48" color="grey-lighten-2">mdi-calendar-check</v-icon>
              <p class="text-grey mt-2">ไม่มีรายการในวันนี้</p>
            </div>

            <v-list v-else lines="one" class="todo-list">
              <!-- ✅ แก้: เพิ่ม class="todo-list-item" เพื่อ override Vuetify prepend spacing -->
              <v-list-item
                v-for="todo in selectedDateTodos"
                :key="todo.id"
                class="todo-list-item px-3"
              >
                <template v-slot:prepend>
                  <v-checkbox
                    v-model="selectedTodoIds"
                    :value="todo.id"
                    hide-details
                    density="compact"
                  ></v-checkbox>
                </template>

                <v-list-item-title :class="{ 'text-decoration-line-through text-grey': todo.isCompleted }">
                  {{ todo.title }}
                </v-list-item-title>

                <v-list-item-subtitle v-if="todo.dueTime" class="text-caption">
                  <v-icon size="small" class="mr-1">mdi-clock</v-icon>
                  {{ formatTime(todo.dueTime) }}
                </v-list-item-subtitle>

                <template v-slot:append>
                  <v-btn
                    icon="mdi-delete-outline"
                    color="grey-lighten-1"
                    variant="text"
                    size="small"
                    :disabled="selectedTodoIds.length > 0"
                    @click="handleDelete(todo.id)"
                  ></v-btn>
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-dialog>
    </template>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '~/stores/useAuthStore'
import { useTodoStore } from '~/stores/useTodoStore'

const authStore = useAuthStore()
const todoStore = useTodoStore()

// --- Types ---
interface CalendarDay {
  date: Date
  dayNumber: number
  dateStr: string
  isCurrentMonth: boolean
}

// --- State ---
const currentDate = ref(new Date())
const selectedDateStr = ref<string>('')
const dialogVisible = ref(false)
const selectedTodoIds = ref<number[]>([])

const dayNames = ['อา', 'จ', 'อัง', 'พ', 'พฤ', 'ศ', 'ส']

// --- Computed Properties ---
const currentYear = computed(() => currentDate.value.getFullYear())
const monthName = computed(() =>
  currentDate.value.toLocaleDateString('th-TH', { month: 'long' })
)

const selectedDateTodos = computed(() =>
  todoStore.todos.filter(t => t.dueDate === selectedDateStr.value)
)

const isAllSelected = computed(() =>
  selectedDateTodos.value.length > 0 &&
  selectedTodoIds.value.length === selectedDateTodos.value.length
)

const isIndeterminate = computed(() =>
  selectedTodoIds.value.length > 0 &&
  selectedTodoIds.value.length < selectedDateTodos.value.length
)

const calendarWeeks = computed((): CalendarDay[][] => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const weeks: CalendarDay[][] = []
  let currentWeek: CalendarDay[] = []

  const createDayObj = (d: Date, isCurrent: boolean): CalendarDay => ({
    date: d,
    dayNumber: d.getDate(),
    dateStr: toLocalDateString(d),
    isCurrentMonth: isCurrent
  })

  // Fill Previous Month days
  const firstDayOfWeek = firstDay.getDay()
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push(createDayObj(new Date(year, month, -firstDayOfWeek + i + 1), false))
  }

  // Fill Current Month days
  for (let day = 1; day <= lastDay.getDate(); day++) {
    currentWeek.push(createDayObj(new Date(year, month, day), true))
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }

  // Fill Next Month days
  let nextDay = 1
  while (currentWeek.length > 0 && currentWeek.length < 7) {
    currentWeek.push(createDayObj(new Date(year, month + 1, nextDay++), false))
  }
  if (currentWeek.length > 0) weeks.push(currentWeek)

  return weeks
})

// --- Helper ---
function toLocalDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// --- Methods ---
function changeMonth(step: number): void {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + step,
    1
  )
}

function isToday(date: Date): boolean {
  return date.toDateString() === new Date().toDateString()
}

function isSelected(dateStr: string): boolean {
  return selectedDateStr.value === dateStr
}

function selectDate(dateStr: string): void {
  selectedDateStr.value = dateStr
  selectedTodoIds.value = []
  dialogVisible.value = true
}

function toggleSelectAll(): void {
  if (isAllSelected.value) {
    selectedTodoIds.value = []
  } else {
    selectedTodoIds.value = selectedDateTodos.value.map(t => t.id)
  }
}

function getTodosForDate(dateStr: string) {
  return todoStore.todos.filter(t => t.dueDate === dateStr)
}

function formatDate(dateStr: string): string {
  if (!dateStr) return ''

  const parts = dateStr.split('-')
  if (parts.length !== 3) return ''

  const year = Number(parts[0])
  const month = Number(parts[1]) - 1
  const day = Number(parts[2])

  if (isNaN(year) || isNaN(month) || isNaN(day)) return ''

  const date = new Date(year, month, day)
  return date.toLocaleDateString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function formatTime(timeStr: string): string {
  if (!timeStr) return ''
  const [hours = '0', minutes = '00'] = timeStr.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'น.' : '.'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${minutes} ${ampm}`
}

// --- Actions ---
async function handleDelete(id: number): Promise<void> {
  if (!confirm('ยืนยันการลบรายการนี้?')) return
  await todoStore.deleteTodo(id)
}

async function handleBulkDelete(): Promise<void> {
  if (!confirm(`ยืนยันการลบทั้งหมด ${selectedTodoIds.value.length} รายการ?`)) return

  try {
    await Promise.all(selectedTodoIds.value.map(id => todoStore.deleteTodo(id)))
    selectedTodoIds.value = []
  } catch (err) {
    console.error('Bulk delete failed', err)
  }
}

// --- Lifecycle & Watchers ---
onMounted(() => {
  if (authStore.user) todoStore.fetchTodos()
})

watch(
  () => authStore.user,
  (user) => {
    if (user) {
      todoStore.fetchTodos()
    } else {
      todoStore.todos = []
    }
  }
)
</script>

<style scoped>
.border { border: 1px solid #e0e0e0; }
.calendar-day { cursor: pointer; transition: background 0.2s; }
.calendar-day:hover { background-color: #f5f5f5 !important; }
.selected-day { border: 2px solid #9c27b0 !important; }

.todo-stack { max-height: 80px; overflow: hidden; }
.todo-item-mini {
  font-size: 0.7rem;
  padding: 2px 4px;
  margin-bottom: 2px;
  border-radius: 4px;
  background-color: #9575CD;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4px;
}
.todo-item-mini.completed {
  text-decoration: line-through;
  opacity: 0.6;
}
.todo-time {
  font-size: 0.6rem;
  opacity: 0.9;
  white-space: nowrap;
}
.text-tiny { font-size: 0.65rem; }

/* ✅ Fix: ลด gap ระหว่าง checkbox (prepend) กับ title */
.todo-list :deep(.todo-list-item .v-list-item__prepend) {
  padding-inline-end: 8px;
}

/* ✅ Fix: ล้าง padding-inline-start ที่ Vuetify inject ให้ content area */
.todo-list :deep(.todo-list-item .v-list-item__content) {
  padding-inline-start: 0 !important;
}
</style>