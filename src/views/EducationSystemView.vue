<template>
  <div class="education-system" style="background-color: white; min-height: 100vh;">
    <!-- 顶部导航 -->
    <div class="header">
      教务管理系统 - 信息查询
    </div>

    <!-- 侧边菜单 -->
    <div class="menu">
      <div 
        v-for="item in menuItems" 
        :key="item.id"
        class="menu-item"
        :class="{ active: activeModule === item.id }"
        @click="switchModule(item.id)"
      >
        {{ item.name }}
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="content">
      <!-- 课表模块 -->
      <div class="module" :class="{ active: activeModule === 'timetable' }">
        <h2>课表查询</h2>
        <div class="filter-bar">
          <select v-model="timetableFilters.weekNumber" @change="filterTimetable">
            <option value="all">全部周数</option>
            <option v-for="i in 16" :key="i" :value="i.toString()">第{{ i }}周</option>
          </select>
          <select v-model="timetableFilters.week" @change="filterTimetable">
            <option value="all">全部星期</option>
            <option v-for="i in 7" :key="i" :value="i.toString()">星期{{ ['日', '一', '二', '三', '四', '五', '六'][i] }}</option>
          </select>
          <select v-model="timetableFilters.time" @change="filterTimetable">
            <option value="all">全部时段</option>
            <option value="morning">上午</option>
            <option value="afternoon">下午</option>
            <option value="evening">晚上</option>
          </select>
          <span>{{ courseCountText }}</span>
        </div>
        <div class="timetable">
          <table class="timetable-table">
            <thead>
              <tr>
                <th>星期/节次</th>
                <th v-for="i in 7" :key="i">星期{{ ['日', '一', '二', '三', '四', '五', '六'][i] }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="session in sessions" :key="session.id">
                <td class="session-cell">{{ session.name }}</td>
                <td 
                  v-for="i in 7" 
                  :key="i"
                  class="course-cell"
                >
                  <div 
                    v-for="course in getCoursesByWeekdayAndSession(i, session.id)" 
                    :key="course.course + course.session"
                    class="course-card"
                  >
                    <div><strong>{{ course.course }}({{ course.credit }})</strong></div>
                    <div>{{ course.teacher }}</div>
                    <div v-if="course.weeks">{{ course.weeks }} {{ course.time }} {{ course.room }}</div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 成绩模块 -->
      <div class="module" :class="{ active: activeModule === 'score' }">
        <h2>成绩查询</h2>
        <div class="filter-bar">
          <select v-model="scoreFilter.term" @change="filterScore">
            <option value="all">全部学期</option>
            <option value="2025-2026学年第1学期">2025-2026学年第1学期</option>
          </select>
          <button @click="sortScore('total')">按百分成绩排序</button>
          <button @click="sortScore('credit')">按学分排序</button>
          <button @click="sortScore('reset')">重置排序</button>
        </div>
        <table id="score-table">
          <thead>
            <tr>
              <th>课程名</th>
              <th>百分成绩</th>
              <th>课程类别</th>
              <th>学分</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredScoreData" :key="item.course">
              <td>{{ item.course }}</td>
              <td>{{ item.score }}</td>
              <td>{{ item.category }}</td>
              <td>{{ item.credit }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 绩点模块 -->
      <div class="module" :class="{ active: activeModule === 'gpa' }">
        <h2>绩点查询</h2>
        <div class="filter-bar">
          <select v-model="gpaFilter.term" @change="filterGPA">
            <option value="all">全部学期</option>
            <option value="2025-2026学年">2025-2026学年</option>
          </select>
          <button @click="sortGPA('gpa')">按绩点排序</button>
          <button @click="sortGPA('class')">按班级排名排序</button>
        </div>
        <table id="gpa-table">
          <thead>
            <tr>
              <th>学期</th>
              <th>平均绩点</th>
              <th>班级排名</th>
              <th>专业排名</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredGPAData" :key="item.term">
              <td>{{ item.term }}</td>
              <td>{{ item.gpa }}</td>
              <td>{{ item.classRank }}</td>
              <td>{{ item.majorRank }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 学分模块 -->
      <div class="module" :class="{ active: activeModule === 'credit' }">
        <h2>学分查询</h2>
        <div class="filter-bar">
          <select v-model="creditFilter.term" @change="filterCredit">
            <option value="all">全部学期</option>
            <option value="2025-2026学年第1学期">2025-2026学年第1学期</option>
          </select>
          <button @click="sortCredit('earned')">按已获学分排序</button>
          <button @click="sortCredit('failed')">按不及格学分排序</button>
        </div>
        <table id="credit-table">
          <thead>
            <tr>
              <th>学期</th>
              <th>已获学分</th>
              <th>已选学分</th>
              <th>不及格学分</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredCreditData" :key="item.term">
              <td>{{ item.term }}</td>
              <td>{{ item.earned }}</td>
              <td>{{ item.selected }}</td>
              <td>{{ item.failed }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 菜单数据
const menuItems = [
  { id: 'timetable', name: '课表查询' },
  { id: 'score', name: '成绩查询' },
  { id: 'gpa', name: '绩点查询' },
  { id: 'credit', name: '学分查询' }
];

// 当前激活的模块
const activeModule = ref('timetable');

// 切换模块
const switchModule = (moduleId: string) => {
  activeModule.value = moduleId;
};

// 1. 模拟数据
// 课表数据
const timetableData = [
  // 周一课程
  { weekday: 1, session: '1-2', course: '高等数学A(二)', credit: '4学分', teacher: '李锦成', weeks: '1-16周', time: '1-2节', room: 'E4-102' },
  { weekday: 1, session: '6-7', course: '离散数学', credit: '3学分', teacher: '彭佳林', weeks: '1-16周', time: '6-8节', room: 'D4-102' },
  { weekday: 1, session: '3-5', course: '离散数学', credit: '3学分', teacher: '彭佳林', weeks: '1-15周(单)', time: '3-4节', room: 'C2-203' },
  // 周二课程
  { weekday: 2, session: '3-5', course: '大学英语2', credit: '2学分', teacher: '傅晓', weeks: '2-16周(双)', time: '3-4节', room: 'B309' },
  { weekday: 2, session: '3-5', course: '大学英语2', credit: '2学分', teacher: '傅晓', weeks: '1-15周(单)', time: '3-4节', room: 'C2-301' },
  { weekday: 2, session: '6-7', course: '大学物理实验(一)', credit: '1学分', teacher: '潘光武', weeks: '1-2周', time: '6-8节', room: 'C4-102' },
  { weekday: 2, session: '8-9', course: '大学物理实验(一)', credit: '1学分', teacher: '潘光武', weeks: '1-2周', time: '6-8节', room: 'C4-102' },
  { weekday: 2, session: '11-13', course: 'WEB程序设计', credit: '2学分', teacher: '王晋隆', weeks: '1-11周', time: '11-13节', room: 'D1-201' },
  
  // 周三课程
  { weekday: 3, session: '3-5', course: '高等数学A(二)', credit: '4学分', teacher: '李锦成', weeks: '1-16周', time: '3-4节', room: 'E4-102' },
  { weekday: 3, session: '6-7', course: '大学物理(一)', credit: '4学分', teacher: '陆遥', weeks: '1-16周', time: '6-7节', room: 'D2-202' },
  { weekday: 3, session: '8-9', course: '形势与政策(二)', credit: '0.25学分', teacher: '刘英', weeks: '14-15周', time: '8-9节', room: 'E2-204' },
  
  // 周四课程
  { weekday: 4, session: '1-2', course: '体育选项(二)', credit: '1学分', teacher: '具体上课安排请查询个人课表', weeks: '', time: '', room: '' },
  { weekday: 4, session: '6-7', course: '创新创业实践', credit: '1学分', teacher: '黄毅凯', weeks: '3-5周', time: '6-7节', room: 'D4-101' },
  { weekday: 4, session: '8-9', course: '思想道德与法治', credit: '2.5学分', teacher: '刘英', weeks: '1-16周', time: '8-9节', room: 'E2-202' },
  
  // 周五课程
  { weekday: 5, session: '3-5', course: '大学物理(一)', credit: '4学分', teacher: '陆遥', weeks: '1-16周', time: '3-4节', room: 'D2-202' },
  { weekday: 5, session: '11-13', course: 'PYTHON程序设计', credit: '2学分', teacher: '刘景华', weeks: '1-11周', time: '11-13节', room: 'D1-201' }
];

// 成绩数据
const scoreData = [
  { term: '2025-2026学年第1学期', course: '计算机导论', score: 88, category: '专业基础课', credit: 2.5 },
  { term: '2025-2026学年第1学期', course: '程序设计基础实验', score: 90, category: '专业基础课', credit: 1 },
  { term: '2025-2026学年第1学期', course: '程序设计基础', score: 92, category: '专业基础课', credit: 3 },
  { term: '2025-2026学年第1学期', course: '国防知识与军事训练', score: 88, category: '通识教育必修课', credit: 2 },
  { term: '2025-2026学年第1学期', course: '高等数学A(一)', score: 90, category: '专业基础课', credit: 5 },
  { term: '2025-2026学年第1学期', course: '线性代数A1', score: 91, category: '专业基础课', credit: 3 },
  { term: '2025-2026学年第1学期', course: '大学英语1', score: 87, category: '通识教育必修课', credit: 2 },
  { term: '2025-2026学年第1学期', course: '体育选项(一)', score: 91, category: '通识教育必修课', credit: 1 },
  { term: '2025-2026学年第1学期', course: '思想政治理论课实践(一)', score: 90, category: '通识教育必修课', credit: 0.5 },
  { term: '2025-2026学年第1学期', course: '形势与政策(一)', score: 90, category: '通识教育必修课', credit: 0.25 },
  { term: '2025-2026学年第1学期', course: '中国近现代史纲要', score: 66, category: '通识教育必修课', credit: 2.5 },
  { term: '2025-2026学年第1学期', course: '国家安全教育', score: 91, category: '通识教育必修课', credit: 1 },
  { term: '2025-2026学年第1学期', course: '军事理论', score: 85, category: '通识教育必修课', credit: 2 },
  { term: '2025-2026学年第1学期', course: '生命关怀与心理健康', score: 85, category: '通识教育必修课', credit: 2 },
  { term: '2025-2026学年第1学期', course: '大学生职业生涯规划与管理', score: 84, category: '通识教育必修课', credit: 0.5 }
];

// 绩点数据
const gpaData = [
  { term: '2025-2026学年', gpa: 4.35, classRank: '3/38', majorRank: '3/77' },
];

// 学分数据
const creditData = [
  { term: '2025-2026学年第1学期', earned: 28.75, selected: 28.75, failed: 0 },
];

// 2. 课表相关
const sessions = [
  { id: '1-2', name: '上午 1-2节' },
  { id: '3-5', name: '上午 3-5节' },
  { id: '6-7', name: '下午 6-7节' },
  { id: '8-9', name: '下午 8-9节' },
  { id: '10', name: '晚上 第10节' },
  { id: '11-13', name: '晚上 11-13节' }
];

// 课表筛选条件
const timetableFilters = ref({
  weekNumber: 'all',
  week: 'all',
  time: 'all'
});

// 过滤后的课表数据
const filteredTimetableData = computed(() => {
  let data = [...timetableData];
  
  // 按周数筛选
  if (timetableFilters.value.weekNumber !== 'all') {
    const weekNum = parseInt(timetableFilters.value.weekNumber);
    data = data.filter(item => {
      const weeks = item.weeks;
      if (!weeks) return false;
      
      if (weeks.includes('(单)')) {
        return weekNum % 2 === 1 && weekNum >= 1 && weekNum <= 15;
      } else if (weeks.includes('(双)')) {
        return weekNum % 2 === 0 && weekNum >= 2 && weekNum <= 16;
      } else {
        const rangeMatch = weeks.match(/(\d+)-(\d+)周/);
        if (rangeMatch) {
          const start = parseInt(rangeMatch[1]);
          const end = parseInt(rangeMatch[2]);
          return weekNum >= start && weekNum <= end;
        }
        return false;
      }
    });
  }
  
  // 按星期筛选
  if (timetableFilters.value.week !== 'all') {
    const weekNum = parseInt(timetableFilters.value.week);
    data = data.filter(item => item.weekday === weekNum);
  }
  
  // 按时段筛选
  if (timetableFilters.value.time !== 'all') {
    data = data.filter(item => {
      const session = item.session;
      if (timetableFilters.value.time === 'morning') {
        return session === '1-2' || session === '3-5';
      } else if (timetableFilters.value.time === 'afternoon') {
        return session === '6-7' || session === '8-9';
      } else if (timetableFilters.value.time === 'evening') {
        return session === '10' || session === '11-13';
      }
      return true;
    });
  }
  
  return data;
});

// 根据星期和节次获取课程
const getCoursesByWeekdayAndSession = (weekday: number, sessionId: string) => {
  return filteredTimetableData.value.filter(item => item.weekday === weekday && item.session === sessionId);
};

// 课程数量文本
const courseCountText = computed(() => {
  const today = new Date().getDay() || 7; // 周日返回0，转成7
  const todayCourses = timetableData.filter(item => item.weekday === today).length;
  return `今日课程：${todayCourses}节 | 本周课程：${timetableData.length}节`;
});

// 筛选课表
const filterTimetable = () => {
  // 筛选逻辑已在computed中处理
};

// 3. 成绩相关
const scoreFilter = ref({
  term: 'all'
});

// 过滤后的成绩数据
const filteredScoreData = ref([...scoreData]);

// 筛选成绩
const filterScore = () => {
  let data = [...scoreData];
  
  if (scoreFilter.value.term !== 'all') {
    data = data.filter(item => item.term === scoreFilter.value.term);
  }
  
  filteredScoreData.value = data;
};

// 排序成绩
const sortScore = (type: string) => {
  let data = [...scoreData];
  
  // 先应用学期筛选
  if (scoreFilter.value.term !== 'all') {
    data = data.filter(item => item.term === scoreFilter.value.term);
  }
  
  // 再应用排序
  if (type === 'total') {
    data.sort((a, b) => b.score - a.score); // 降序
  } else if (type === 'credit') {
    data.sort((a, b) => b.credit - a.credit); // 降序
  } else {
    // 重置时也应用学期筛选
    data = [...scoreData];
    if (scoreFilter.value.term !== 'all') {
      data = data.filter(item => item.term === scoreFilter.value.term);
    }
  }
  
  filteredScoreData.value = data;
};

// 4. 绩点相关
const gpaFilter = ref({
  term: 'all'
});

// 过滤后的绩点数据
const filteredGPAData = ref([...gpaData]);

// 筛选绩点
const filterGPA = () => {
  let data = [...gpaData];
  
  if (gpaFilter.value.term !== 'all') {
    data = data.filter(item => item.term === gpaFilter.value.term);
  }
  
  filteredGPAData.value = data;
};

// 排序绩点
const sortGPA = (type: string) => {
  let data = [...gpaData];
  
  if (type === 'gpa') {
    data.sort((a, b) => b.gpa - a.gpa);
  } else if (type === 'class') {
    // 处理班级排名格式，从"3/38"中提取数字进行排序
    data.sort((a, b) => {
      const rankA = parseInt(a.classRank.split('/')[0]);
      const rankB = parseInt(b.classRank.split('/')[0]);
      return rankA - rankB;
    });
  }
  
  filteredGPAData.value = data;
};

// 5. 学分相关
const creditFilter = ref({
  term: 'all'
});

// 过滤后的学分数据
const filteredCreditData = ref([...creditData]);

// 筛选学分
const filterCredit = () => {
  let data = [...creditData];
  
  if (creditFilter.value.term !== 'all') {
    data = data.filter(item => item.term === creditFilter.value.term);
  }
  
  filteredCreditData.value = data;
};

// 排序学分
const sortCredit = (type: string) => {
  let data = [...creditData];
  
  if (type === 'earned') {
    data.sort((a, b) => b.earned - a.earned);
  } else if (type === 'failed') {
    data.sort((a, b) => b.failed - a.failed);
  }
  
  filteredCreditData.value = data;
};

// 初始化
onMounted(() => {
  filterScore();
  filterGPA();
  filterCredit();
});
</script>

<style scoped>
/* 全局样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: "Microsoft Yahei", sans-serif;
}

body {
  background-color: white;
  color: #333;
}

/* 顶部导航 */
.header {
  background-color: #3c76fb;
  color: white;
  padding: 15px 20px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
}

/* 侧边菜单 */
.menu {
  width: 200px;
  background-color: white;
  position: fixed;
  top: 60px;
  bottom: 0;
  box-shadow: 2px 0 5px rgba(0,0,0,0.1);
}

.menu-item {
  padding: 15px 20px;
  cursor: pointer;
  border-left: 3px solid transparent;
  transition: all 0.3s;
}

.menu-item.active {
  background-color: #e8f3ff;
  border-left-color: #165DFF;
  color: #165DFF;
  font-weight: bold;
}

.menu-item:hover {
  background-color: #f0f7ff;
}

/* 内容区域 */
.content {
  margin-left: 200px;
  padding: 20px;
}

.module {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  display: none;
}

.module.active {
  display: block;
}

/* 筛选栏样式 */
.filter-bar {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: center;
}

.filter-bar select, .filter-bar button {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.filter-bar button {
  background-color: #165DFF;
  color: white;
  border: none;
  cursor: pointer;
  transition: background-color 0.3s;
}

.filter-bar button:hover {
  background-color: #0e48d8;
}

/* 表格样式 */
table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

th, td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

th {
  background-color: #f8f9fa;
  font-weight: bold;
  cursor: pointer;
}

th:hover {
  background-color: #e8f3ff;
}

/* 课表样式 */
.timetable {
  margin-top: 20px;
}

.timetable-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.timetable-table th,
.timetable-table td {
  padding: 8px;
  text-align: center;
  border: 1px solid #ddd;
  vertical-align: top;
}

.timetable-table th {
  background-color: #f8f9fa;
  font-weight: bold;
  white-space: nowrap;
}

.session-cell {
  background-color: #f8f9fa;
  font-weight: bold;
  white-space: nowrap;
}

.course-cell {
  min-height: 120px;
  padding: 5px;
}

.course-card {
  background-color: #e8f3ff;
  padding: 8px;
  border-radius: 4px;
  margin-bottom: 5px;
  border-left: 3px solid #165DFF;
  font-size: 12px;
}

.course-card strong {
  display: block;
  margin-bottom: 4px;
}

.course-card div {
  margin-bottom: 2px;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .menu {
    width: 100%;
    height: auto;
    position: relative;
    top: 0;
    display: flex;
    flex-wrap: wrap;
  }
  .content {
    margin-left: 0;
  }
  .timetable {
    overflow-x: auto;
  }
  .timetable-table {
    min-width: 800px;
  }
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .filter-bar select,
  .filter-bar button {
    width: 100%;
  }
}
</style>