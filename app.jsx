const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ==================== 自定义 Hooks ====================

// 自定义 Hook: useLocalStorage - 封装本地存储逻辑
function useLocalStorage(key, initialValue) {
    // 从 localStorage 读取数据
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(`读取 localStorage key "${key}" 失败:`, error);
            return initialValue;
        }
    });

    // 封装 setValue 函数，自动保存到 localStorage
    const setValue = useCallback((value) => {
        try {
            // 支持传入函数或直接传入值
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.error(`保存 localStorage key "${key}" 失败:`, error);
        }
    }, [key, storedValue]);

    return [storedValue, setValue];
}

// 自定义 Hook: useDebounce - 搜索防抖逻辑
function useDebounce(value, delay = 500) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        // 清理函数：每次 value 变化或组件卸载时清除定时器
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

// ==================== 课程项组件 ====================
function CourseItem({ course, onDelete, onStudy, onEdit }) {
    return (
        <div className="course-item">
            <div className="course-info">
                <div className="course-name">
                    <i className="fas fa-book"></i>
                    {course.name}
                </div>
                <div className="course-description">
                    {course.description || '暂无简介'}
                </div>
            </div>
            <div className="course-actions">
                <button 
                    className="btn-study"
                    onClick={() => onStudy(course)}
                >
                    <i className="fas fa-play"></i>
                    学习
                </button>
                <button 
                    className="btn-edit"
                    onClick={() => onEdit(course)}
                    title="编辑课程"
                >
                    <i className="fas fa-edit"></i>
                </button>
                <button 
                    className="btn-delete"
                    onClick={() => onDelete(course.id)}
                    title="删除课程"
                >
                    <i className="fas fa-trash"></i>
                </button>
            </div>
        </div>
    );
}

// ==================== 课程列表组件 ====================
function CourseList({ courses, onDelete, onStudy, onEdit }) {
    if (courses.length === 0) {
        return (
            <div className="empty-list">
                <i className="fas fa-inbox"></i>
                <p>暂无课程，请添加课程</p>
            </div>
        );
    }

    return (
        <div className="course-list">
            {courses.map(course => (
                <CourseItem 
                    key={course.id} 
                    course={course}
                    onDelete={onDelete}
                    onStudy={onStudy}
                    onEdit={onEdit}
                />
            ))}
        </div>
    );
}

// ==================== 课程表单组件 ====================
function CourseForm({ onAddCourse, inputRef }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 输入校验
    const validate = useCallback(() => {
        const newErrors = {};
        
        if (!name.trim()) {
            newErrors.name = '课程名称不能为空';
        } else if (name.trim().length < 2) {
            newErrors.name = '课程名称至少需要2个字符';
        } else if (name.trim().length > 50) {
            newErrors.name = '课程名称不能超过50个字符';
        }

        if (description.trim().length > 200) {
            newErrors.description = '课程简介不能超过200个字符';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [name, description]);

    const handleSubmit = useCallback((e) => {
        e.preventDefault();
        
        if (!validate()) {
            return;
        }

        setIsSubmitting(true);

        // 创建新课程对象
        const newCourse = {
            id: Date.now(),
            name: name.trim(),
            description: description.trim()
        };

        // 调用父组件的添加方法
        onAddCourse(newCourse);

        // 重置表单
        setName('');
        setDescription('');
        setErrors({});
        setIsSubmitting(false);

        // 使用 useRef 实现自动聚焦
        if (inputRef && inputRef.current) {
            inputRef.current.focus();
        }
    }, [name, description, validate, onAddCourse, inputRef]);

    return (
        <div className="course-form">
            <h2>
                <i className="fas fa-plus-circle"></i>
                添加新课程
            </h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="courseName">课程名称 *</label>
                    <input
                        ref={inputRef}
                        id="courseName"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="请输入课程名称"
                        className={errors.name ? 'error' : ''}
                    />
                    {errors.name && (
                        <div className="error-message">
                            <i className="fas fa-exclamation-circle"></i> {errors.name}
                        </div>
                    )}
                </div>
                <div className="form-group">
                    <label htmlFor="courseDescription">课程简介</label>
                    <textarea
                        id="courseDescription"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="请输入课程简介（可选）"
                        className={errors.description ? 'error' : ''}
                    />
                    {errors.description && (
                        <div className="error-message">
                            <i className="fas fa-exclamation-circle"></i> {errors.description}
                        </div>
                    )}
                </div>
                <button 
                    type="submit" 
                    className="btn-add"
                    disabled={isSubmitting}
                >
                    <i className="fas fa-plus"></i>
                    {isSubmitting ? '添加中...' : '添加课程'}
                </button>
            </form>
        </div>
    );
}

// ==================== 搜索组件 ====================
function SearchBar({ searchTerm, onSearchChange }) {
    return (
        <div className="search-bar">
            <i className="fas fa-search"></i>
            <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="搜索课程名称..."
            />
            {searchTerm && (
                <button 
                    className="btn-clear-search"
                    onClick={() => onSearchChange('')}
                    title="清除搜索"
                >
                    <i className="fas fa-times"></i>
                </button>
            )}
        </div>
    );
}

// ==================== 编辑弹窗组件 ====================
function EditModal({ course, onSave, onClose }) {
    const [name, setName] = useState(course?.name || '');
    const [description, setDescription] = useState(course?.description || '');
    const [errors, setErrors] = useState({});

    if (!course) return null;

    const validate = () => {
        const newErrors = {};
        
        if (!name.trim()) {
            newErrors.name = '课程名称不能为空';
        } else if (name.trim().length < 2) {
            newErrors.name = '课程名称至少需要2个字符';
        } else if (name.trim().length > 50) {
            newErrors.name = '课程名称不能超过50个字符';
        }

        if (description.trim().length > 200) {
            newErrors.description = '课程简介不能超过200个字符';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) {
            return;
        }

        onSave({
            ...course,
            name: name.trim(),
            description: description.trim()
        });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal edit-modal" onClick={(e) => e.stopPropagation()}>
                <i className="fas fa-edit"></i>
                <h3>编辑课程</h3>
                <div className="form-group">
                    <label htmlFor="editName">课程名称 *</label>
                    <input
                        id="editName"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={errors.name ? 'error' : ''}
                    />
                    {errors.name && (
                        <div className="error-message">
                            <i className="fas fa-exclamation-circle"></i> {errors.name}
                        </div>
                    )}
                </div>
                <div className="form-group">
                    <label htmlFor="editDescription">课程简介</label>
                    <textarea
                        id="editDescription"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className={errors.description ? 'error' : ''}
                    />
                    {errors.description && (
                        <div className="error-message">
                            <i className="fas fa-exclamation-circle"></i> {errors.description}
                        </div>
                    )}
                </div>
                <div className="modal-actions">
                    <button className="btn-cancel" onClick={onClose}>
                        取消
                    </button>
                    <button className="btn-confirm" onClick={handleSave}>
                        保存修改
                    </button>
                </div>
            </div>
        </div>
    );
}

// ==================== 学习弹窗组件 ====================
function StudyModal({ course, onClose }) {
    if (!course) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <i className="fas fa-graduation-cap"></i>
                <h3>开始学习</h3>
                <p>您即将开始学习《{course.name}》</p>
                <p style={{ color: '#999', fontSize: '0.9rem' }}>
                    课程简介：{course.description || '暂无简介'}
                </p>
                <button className="btn-confirm" onClick={onClose}>
                    好的，开始学习！
                </button>
            </div>
        </div>
    );
}

// ==================== 主应用组件 ====================
function App() {
    // 使用自定义 Hook useLocalStorage 管理课程列表
    const [courses, setCourses] = useLocalStorage('courses', []);
    
    // 状态管理：学习弹窗
    const [studyCourse, setStudyCourse] = useState(null);
    // 状态管理：编辑弹窗
    const [editCourse, setEditCourse] = useState(null);
    // 状态管理：搜索关键词
    const [searchTerm, setSearchTerm] = useState('');
    
    // 使用 useRef 获取输入框 DOM 引用
    const inputRef = useRef(null);

    // 使用 useDebounce 防抖处理搜索关键词
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    // 使用 useEffect 在页面首次加载时聚焦输入框
    useEffect(() => {
        if (inputRef && inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    // 使用 useMemo 缓存搜索过滤后的课程列表
    const filteredCourses = useMemo(() => {
        if (!debouncedSearchTerm.trim()) {
            return courses;
        }
        return courses.filter(course => 
            course.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
        );
    }, [courses, debouncedSearchTerm]);

    // 使用 useCallback 优化添加课程函数
    const handleAddCourse = useCallback((newCourse) => {
        setCourses(prevCourses => [...prevCourses, newCourse]);
    }, [setCourses]);

    // 使用 useCallback 优化删除课程函数
    const handleDeleteCourse = useCallback((courseId) => {
        setCourses(prevCourses => 
            prevCourses.filter(course => course.id !== courseId)
        );
    }, [setCourses]);

    // 使用 useCallback 优化学习课程函数
    const handleStudyCourse = useCallback((course) => {
        setStudyCourse(course);
    }, []);

    // 使用 useCallback 优化编辑课程函数
    const handleEditCourse = useCallback((course) => {
        setEditCourse(course);
    }, []);

    // 使用 useCallback 优化保存编辑函数
    const handleSaveEdit = useCallback((updatedCourse) => {
        setCourses(prevCourses => 
            prevCourses.map(course => 
                course.id === updatedCourse.id ? updatedCourse : course
            )
        );
        setEditCourse(null);
    }, [setCourses]);

    // 使用 useCallback 优化关闭弹窗函数
    const handleCloseModal = useCallback(() => {
        setStudyCourse(null);
    }, []);

    // 使用 useCallback 优化关闭编辑弹窗函数
    const handleCloseEditModal = useCallback(() => {
        setEditCourse(null);
    }, []);

    // 使用 useCallback 优化搜索变化函数
    const handleSearchChange = useCallback((value) => {
        setSearchTerm(value);
    }, []);

    return (
        <div className="container">
            {/* 页面标题区域 */}
            <header className="header">
                <h1>
                    <i className="fas fa-graduation-cap"></i>
                    课程管理系统
                </h1>
                <p>管理您的学习课程，轻松添加、删除和学习课程</p>
            </header>

            {/* 课程输入区域 */}
            <CourseForm onAddCourse={handleAddCourse} inputRef={inputRef} />

            {/* 搜索区域 */}
            <div className="search-section">
                <SearchBar 
                    searchTerm={searchTerm}
                    onSearchChange={handleSearchChange}
                />
            </div>

            {/* 课程列表展示区域 */}
            <div className="course-list-section">
                <h2>
                    <span>
                        <i className="fas fa-list"></i>
                        我的课程
                    </span>
                    <span className="course-count">
                        {filteredCourses.length} / {courses.length} 门课程
                    </span>
                </h2>
                <CourseList 
                    courses={filteredCourses}
                    onDelete={handleDeleteCourse}
                    onStudy={handleStudyCourse}
                    onEdit={handleEditCourse}
                />
            </div>

            {/* 页面底部说明区域 */}
            <footer className="footer">
                <p>课程管理系统 - 使用 React 构建</p>
                <p>数据已自动保存到本地存储</p>
                <div className="tech-stack">
                    <span className="tech-badge">React</span>
                    <span className="tech-badge">JSX</span>
                    <span className="tech-badge">useState</span>
                    <span className="tech-badge">useEffect</span>
                    <span className="tech-badge">useRef</span>
                    <span className="tech-badge">useMemo</span>
                    <span className="tech-badge">useCallback</span>
                    <span className="tech-badge">自定义Hook</span>
                </div>
            </footer>

            {/* 学习弹窗 */}
            {studyCourse && (
                <StudyModal 
                    course={studyCourse}
                    onClose={handleCloseModal}
                />
            )}

            {/* 编辑弹窗 */}
            {editCourse && (
                <EditModal 
                    course={editCourse}
                    onSave={handleSaveEdit}
                    onClose={handleCloseEditModal}
                />
            )}
        </div>
    );
}

// ==================== 渲染应用 ====================
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
