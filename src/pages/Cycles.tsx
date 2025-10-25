import React, { useEffect, useMemo, useState } from 'react'
import { Cycle, CreateCycleData, UpdateCycleData, CycleStatus, Course } from '@/types'
import { api } from '@/services/api'
import { Plus, RefreshCw, Edit3, Trash2 } from 'lucide-react'

function formatDateInputValue (isoOrYmd: string) {
  if (!isoOrYmd) return ''
  // Accept ISO like 2025-11-01T00:00:00.000Z or YYYY-MM-DD
  return isoOrYmd.slice(0, 10)
}

export default function CyclesPage () {
  const [cycles, setCycles] = useState<Cycle[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Cycle | null>(null)
  const [filterStatus, setFilterStatus] = useState<CycleStatus | 'ALL'>('ALL')

  const [form, setForm] = useState<{ title_en: string; title_ar: string; startDate: string; endDate: string; selectedCourseIds: string[] }>(
    { title_en: '', title_ar: '', startDate: '', endDate: '', selectedCourseIds: [] }
  )
  const [newCourseId, setNewCourseId] = useState('')

  const filteredCycles = useMemo(() => {
    if (filterStatus === 'ALL') return cycles
    return cycles.filter(c => c.status === filterStatus)
  }, [cycles, filterStatus])

  useEffect(() => { loadCycles(); loadCourses() }, [])

  async function loadCycles () {
    setIsLoading(true)
    setError(null)
    try {
      const list = await api.cycles.getAll()
      setCycles(list)
    } catch (err) {
      setError('فشل في جلب الدورات')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  async function loadCourses () {
    try {
      const res = await api.courses.getAll()
      if (res.success) setCourses(res.data)
    } catch (err) {
      console.error('فشل في جلب الكورسات', err)
    }
  }

  function openCreateDialog () {
    setEditing(null)
    setForm({ title_en: '', title_ar: '', startDate: '', endDate: '', selectedCourseIds: [] })
    setNewCourseId('')
    setDialogOpen(true)
  }

  function openEditDialog (c: Cycle) {
    setEditing(c)
    setForm({
      title_en: c.title_en,
      title_ar: c.title_ar,
      startDate: formatDateInputValue(c.startDate),
      endDate: formatDateInputValue(c.endDate),
      selectedCourseIds: (c.courses || []).map(cc => cc.id)
    })
    setNewCourseId('')
    setDialogOpen(true)

    // إذا لم تُعد واجهة getAll الكورسات داخل الدورة، نجلبها حسب الحالة ثم نصفي بالـ cycleId
    if (!c.courses || c.courses.length === 0) {
      api.cycles.getCoursesByStatus(c.status as 'UPCOMING' | 'CURRENT' | 'PAST')
        .then(list => {
          const selected = list.filter(item => item.cycleId === c.id).map(item => item.id)
          setForm(prev => ({ ...prev, selectedCourseIds: selected }))
        })
        .catch(err => console.error('فشل في جلب كورسات الدورة للتعديل:', err))
    }
  }

  async function handleSubmit (e: React.FormEvent) {
    e.preventDefault()
    try {
      if (editing) {
        // احسب الفرق بين الكورسات الحالية والمختارة الآن
        const currentIds = new Set((editing.courses || []).map(c => c.id))
        const nextIds = new Set(form.selectedCourseIds)
        const addCourseIds = [...nextIds].filter(id => !currentIds.has(id))
        const removeCourseIds = [...currentIds].filter(id => !nextIds.has(id))

        const payload: UpdateCycleData = {
          title_en: form.title_en.trim() || undefined,
          title_ar: form.title_ar.trim() || undefined,
          startDate: form.startDate || undefined,
          endDate: form.endDate || undefined,
          addCourseIds: addCourseIds.length ? addCourseIds : undefined,
          removeCourseIds: removeCourseIds.length ? removeCourseIds : undefined
        }

        const res = await api.cycles.update(editing.id, payload)
        console.log('Update response:', res)
        
        // تحديث محلي فوري بدلاً من إعادة جلب البيانات
        setCycles(prevCycles => 
          prevCycles.map(cycle => 
            cycle.id === editing.id 
              ? { ...cycle, ...res.data, courses: res.data.courses }
              : cycle
          )
        )
        // إعادة تعيين النموذج وإغلاق النافذة
        setDialogOpen(false)
        setEditing(null)
        setForm({ title_en: '', title_ar: '', startDate: '', endDate: '', selectedCourseIds: [] })
      } else {
        const payload: CreateCycleData = {
          title_en: form.title_en.trim(),
          title_ar: form.title_ar.trim(),
          startDate: form.startDate,
          endDate: form.endDate,
          courseIds: form.selectedCourseIds
        }
        const res = await api.cycles.create(payload)
        console.log('Create response:', res)
        
        // إضافة الدورة الجديدة إلى القائمة محلياً فوراً
        setCycles(prevCycles => [res.data, ...prevCycles])
        // إعادة تعيين النموذج وإغلاق النافذة
        setDialogOpen(false)
        setForm({ title_en: '', title_ar: '', startDate: '', endDate: '', selectedCourseIds: [] })
      }
    } catch (err) {
      console.error('حصل خطأ أثناء الحفظ', err)
      alert('فشل في حفظ الدورة')
    }
  }

  async function handleDelete (id: string) {
    if (!confirm('هل أنت متأكد من الحذف؟')) return
    try {
      await api.cycles.delete(id)
      // حذف محلي فوري بدلاً من إعادة جلب البيانات
      setCycles(prevCycles => prevCycles.filter(cycle => cycle.id !== id))
    } catch (err) {
      console.error('حصل خطأ أثناء الحذف', err)
      alert('فشل في حذف الدورة')
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6'>
      <div className='max-w-7xl mx-auto space-y-6'>
        {/* Header */}
        <div className='bg-white rounded-xl shadow-sm border border-slate-200 p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-3xl font-bold text-slate-800 mb-2'>إدارة الدورات</h1>
              <p className='text-slate-600'>إدارة وتنظيم دورات الكورسات حسب الفترات الزمنية</p>
            </div>
            <div className='flex items-center gap-3'>
              {/* <button 
                onClick={loadCycles} 
                className='px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-2 transition-colors duration-200 font-medium'
              >
                <RefreshCw size={18} /> تحديث
              </button> */}
              <button 
                onClick={openCreateDialog} 
                className='px-6 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white flex items-center gap-2 transition-all duration-200 font-medium shadow-lg hover:shadow-xl'
              >
                <Plus size={18} /> دورة جديدة
              </button>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className='bg-white rounded-xl shadow-sm border border-slate-200 p-4'>
          <div className='flex items-center gap-3'>
            <label className='text-sm font-medium text-slate-700'>تصفية الحالة:</label>
            <select 
              value={filterStatus} 
              onChange={e => setFilterStatus(e.target.value as any)} 
              className='border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200'
            >
              <option value='ALL'>الكل</option>
              <option value='UPCOMING'>قادمة</option>
              <option value='CURRENT'>جارية</option>
              <option value='PAST'>مكتملة</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className='bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='min-w-full'>
              <thead className='bg-gradient-to-r from-slate-50 to-slate-100'>
                <tr>
                  <th className='text-right p-4 font-semibold text-slate-700'>العنوان (EN)</th>
                  <th className='text-right p-4 font-semibold text-slate-700'>العنوان (AR)</th>
                  <th className='text-right p-4 font-semibold text-slate-700'>تاريخ البداية</th>
                  <th className='text-right p-4 font-semibold text-slate-700'>تاريخ النهاية</th>
                  <th className='text-right p-4 font-semibold text-slate-700'>الحالة</th>
                  <th className='text-right p-4 font-semibold text-slate-700'>الكورسات</th>
                  <th className='text-right p-4 font-semibold text-slate-700'>التحكم</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-200'>
                {isLoading ? (
                  <tr>
                    <td className='p-8 text-center text-slate-500' colSpan={7}>
                      <div className='flex items-center justify-center gap-2'>
                        <RefreshCw className='animate-spin' size={20} />
                        جاري التحميل...
                      </div>
                    </td>
                  </tr>
                ) : filteredCycles.length === 0 ? (
                  <tr>
                    <td className='p-8 text-center text-slate-500' colSpan={7}>
                      <div className='text-center'>
                        <div className='text-4xl mb-2'>📚</div>
                        <p>لا توجد دورات متاحة</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCycles.map(c => (
                    <tr key={c.id} className='hover:bg-slate-50 transition-colors duration-150'>
                      <td className='p-4 font-medium text-slate-800'>{c.title_en}</td>
                      <td className='p-4 font-medium text-slate-800'>{c.title_ar}</td>
                      <td className='p-4 text-slate-600'>{formatDateInputValue(c.startDate)}</td>
                      <td className='p-4 text-slate-600'>{formatDateInputValue(c.endDate)}</td>
                      <td className='p-4'>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          c.status === 'UPCOMING' ? 'bg-blue-100 text-blue-800' :
                          c.status === 'CURRENT' ? 'bg-green-100 text-green-800' :
                          c.status === 'PAST' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {c.status === 'UPCOMING' ? 'قادمة' : c.status === 'CURRENT' ? 'جارية' : c.status === 'PAST' ? 'مكتملة' : 'غير محدد'}
                        </span>
                      </td>
                      <td className='p-4'>
                        {(c.courses && c.courses.length > 0)
                          ? (
                            <div className='flex flex-wrap gap-1'>
                              {c.courses.map(cc => (
                                <span key={cc.id} className='px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-xs'>
                                  {cc.title_ar || cc.title_en}
                                </span>
                              ))}
                            </div>
                          )
                          : <span className='text-slate-400'>—</span>
                        }
                      </td>
                      <td className='p-4'>
                        <div className='flex items-center gap-2'>
                          <button 
                            onClick={() => openEditDialog(c)} 
                            className='p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 transition-all duration-200 group'
                            title='تعديل الدورة'
                          >
                            <Edit3 size={16} className='group-hover:scale-110 transition-transform duration-200' />
                          </button>
                          <button 
                            onClick={() => handleDelete(c.id)} 
                            className='p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 hover:text-red-700 transition-all duration-200 group'
                            title='حذف الدورة'
                          >
                            <Trash2 size={16} className='group-hover:scale-110 transition-transform duration-200' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dialog */}
        {dialogOpen && (
          <div className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
            <div className='bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden'>
              {/* Dialog Header */}
              <div className='bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200'>
                <div className='flex items-center justify-between'>
                  <div>
                    <h2 className='text-xl font-bold text-slate-800'>{editing ? 'تعديل دورة' : 'إنشاء دورة جديدة'}</h2>
                    <p className='text-sm text-slate-600 mt-1'>
                      {editing ? 'قم بتعديل بيانات الدورة' : 'أدخل بيانات الدورة الجديدة'}
                    </p>
                  </div>
                  <button 
                    onClick={() => setDialogOpen(false)} 
                    className='text-slate-400 hover:text-slate-600 transition-colors duration-200 p-2 hover:bg-slate-100 rounded-lg'
                  >
                    <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Dialog Body */}
              <form onSubmit={handleSubmit} className='p-6 space-y-6'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-2'>العنوان (EN)</label>
                    <input 
                      value={form.title_en} 
                      onChange={e => setForm({ ...form, title_en: e.target.value })} 
                      className='w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200' 
                      placeholder='Winter 2025'
                      required 
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-2'>العنوان (AR)</label>
                    <input 
                      value={form.title_ar} 
                      onChange={e => setForm({ ...form, title_ar: e.target.value })} 
                      className='w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200' 
                      placeholder='شتاء 2025'
                      required 
                    />
                  </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-2'>تاريخ البداية</label>
                    <input 
                      type='date' 
                      value={form.startDate} 
                      onChange={e => setForm({ ...form, startDate: e.target.value })} 
                      className='w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200' 
                      required 
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-2'>تاريخ النهاية</label>
                    <input 
                      type='date' 
                      value={form.endDate} 
                      onChange={e => setForm({ ...form, endDate: e.target.value })} 
                      className='w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200' 
                      required 
                    />
                  </div>
                </div>

                <div className='space-y-3'>
                  <label className='block text-sm font-medium text-slate-700'>اختر الكورسات للدورة</label>
                  <div className='flex gap-3'>
                    <select
                      value={newCourseId}
                      onChange={e => setNewCourseId(e.target.value)}
                      className='border border-slate-300 rounded-lg px-4 py-3 flex-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200'
                    >
                      <option value=''>— اختر كورس —</option>
                      {courses
                        .filter(c => !form.selectedCourseIds.includes(c.id))
                        .map(course => (
                          <option key={course.id} value={course.id}>
                            {course.title_ar || course.title_en}
                          </option>
                        ))}
                    </select>
                    <button
                      type='button'
                      className='px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium transition-all duration-200 shadow-lg hover:shadow-xl'
                      onClick={() => {
                        if (newCourseId && !form.selectedCourseIds.includes(newCourseId)) {
                          setForm({ ...form, selectedCourseIds: [...form.selectedCourseIds, newCourseId] })
                          setNewCourseId('')
                        }
                      }}
                    >
                      إضافة كورس
                    </button>
                  </div>

                  {form.selectedCourseIds.length > 0 && (
                    <div className='border border-slate-200 rounded-lg p-4 max-h-48 overflow-y-auto bg-slate-50'>
                      <p className='text-sm font-medium text-slate-700 mb-3'>
                        الكورسات المختارة ({form.selectedCourseIds.length}):
                      </p>
                      <div className='space-y-2'>
                        {form.selectedCourseIds.map(id => {
                          const c = courses.find(cc => cc.id === id)
                          return (
                            <div key={id} className='flex items-center justify-between bg-white rounded-lg p-3 border border-slate-200'>
                              <span className='text-sm font-medium text-slate-800'>
                                {c?.title_ar || c?.title_en || `Course ID: ${id}`}
                              </span>
                              <button
                                type='button'
                                className='text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-md transition-colors duration-200 text-sm font-medium'
                                onClick={() => setForm({ ...form, selectedCourseIds: form.selectedCourseIds.filter(x => x !== id) })}
                              >
                                إزالة
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dialog Footer */}
                <div className='flex items-center justify-end gap-3 pt-4 border-t border-slate-200'>
                  <button 
                    type='button' 
                    onClick={() => setDialogOpen(false)} 
                    className='px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors duration-200 font-medium'
                  >
                    إلغاء
                  </button>
                  <button 
                    type='submit' 
                    className='px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium transition-all duration-200 shadow-lg hover:shadow-xl'
                  >
                    {editing ? 'حفظ التعديلات' : 'إنشاء الدورة'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


