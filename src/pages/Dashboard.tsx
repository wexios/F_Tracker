import FoodAnalyzer from '../components/FoodAnalyzer';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Button, Spin, Tag, Empty, Statistic, Dropdown, Avatar } from 'antd';
import {
    LogoutOutlined,
    FireOutlined,
    ExperimentOutlined,
    CoffeeOutlined,
    ThunderboltOutlined,
    UserOutlined,
    SettingOutlined,
    DownOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';

const { Title, Text } = Typography;

export default function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        const dbUserId = localStorage.getItem('db_user_id');

        if (!token) {
            navigate('/login');
            return;
        }

        if (userData) {
            setUser(JSON.parse(userData));
        }

        if (dbUserId) {
            loadLogs(parseInt(dbUserId));
        } else {
            setLoading(false);
        }
    }, [navigate]);

    const loadLogs = async (userId: number) => {
        setLoading(true);
        try {
            const { FoodService } = await import('../services/apiService');
            const entries = await FoodService.getEntries(userId);
            setLogs(entries);
        } catch (error) {
            console.error("Failed to load logs", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyzed = () => {
        const dbUserId = localStorage.getItem('db_user_id');
        if (dbUserId) loadLogs(parseInt(dbUserId));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('db_user_id');
        navigate('/login');
    };

    const totalLogs = logs.length;
    const totalCalories = logs.reduce((sum, log) => sum + log.calories, 0);

    const profileMenuItems: MenuProps['items'] = [
        {
            key: '1',
            label: (
                <div className="py-1 px-2 pointer-events-none">
                    <p className="font-semibold m-0">{user?.name}</p>
                    <p className="text-gray-500 text-xs m-0">{user?.email}</p>
                </div>
            ),
        },
        { type: 'divider' },
        {
            key: 'settings',
            icon: <SettingOutlined />,
            label: 'Settings',
        },
        {
            key: 'logout',
            danger: true,
            icon: <LogoutOutlined />,
            label: 'Logout',
            onClick: handleLogout,
        },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <Title level={2} className="!mb-0">Dashboard</Title>
                    <Text type="secondary" className="text-sm tracking-wide uppercase font-semibold">Activity Overview</Text>
                </div>
                {user && (
                    <Dropdown menu={{ items: profileMenuItems }} placement="bottomRight" arrow trigger={['click']}>
                        <Button type="text" className="h-auto p-2 hover:bg-gray-100 rounded-full flex items-center gap-3 transition-colors text-left border border-gray-200 shadow-sm">
                            <Avatar size="large" icon={<UserOutlined />} className="bg-blue-600 text-white" />
                            <div className="hidden sm:block leading-tight pr-2">
                                <div className="font-semibold text-gray-800">{user.name}</div>
                                <div className="text-xs text-gray-500">{user.email || 'Free Plan'}</div>
                            </div>
                            <DownOutlined className="text-gray-400 text-xs hidden sm:block" />
                        </Button>
                    </Dropdown>
                )}
            </div>

            <Row gutter={[24, 24]} className="mb-8">
                <Col xs={24} sm={12} lg={8}>
                    <Card className="shadow-sm border-gray-100 rounded-2xl hover:shadow-md transition-shadow h-full flex flex-col p-[20px] my-[20px] justify-center">
                        <Statistic
                            title={<span className="text-gray-500 font-medium">Total Entries Logged</span>}
                            value={totalLogs}
                            prefix={<div className="bg-blue-50 p-2 rounded-lg inline-flex items-center justify-center mr-3"><ExperimentOutlined className="text-blue-600 text-xl" /></div>}
                            valueStyle={{ color: '#1f2937', fontWeight: 700, fontSize: '2rem' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <Card className="shadow-sm border-gray-100 rounded-2xl hover:shadow-md transition-shadow h-full flex flex-col justify-center">
                        <Statistic
                            title={<span className="text-gray-500 font-medium">Total Calories Consumed</span>}
                            value={totalCalories}
                            suffix={<span className="text-base text-gray-400 font-normal ml-1">kcal</span>}
                            prefix={<div className="bg-orange-50 p-2 rounded-lg inline-flex items-center justify-center mr-3"><FireOutlined className="text-orange-500 text-xl" /></div>}
                            valueStyle={{ color: '#1f2937', fontWeight: 700, fontSize: '2rem' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[32, 32]}>
                <Col xs={24} xl={16}>
                    <Card
                        title={
                            <div className="flex items-center justify-between">
                                <Title level={4} className="!m-0 flex items-center gap-2">
                                    Recent Food History
                                </Title>
                                <Tag color="blue" className="rounded-full px-3">{logs.length} Meals</Tag>
                            </div>
                        }
                        className="shadow-sm border-gray-100 rounded-2xl h-full"
                        styles={{ body: { padding: '24px' } }}
                    >
                        {loading ? (
                            <div className="flex justify-center items-center h-64">
                                <Spin size="large" />
                            </div>
                        ) : logs.length === 0 ? (
                            <div className="py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description={
                                        <div className="flex flex-col items-center">
                                            <span className="text-gray-500 text-base font-medium mb-1">Your Food Diary is Empty</span>
                                            <span className="text-gray-400 text-sm">Analyze your first meal to start tracking.</span>
                                        </div>
                                    }
                                />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar pb-4 pt-2">
                                {logs.map((log) => (
                                    <Card
                                        key={log.id}
                                        className="border border-gray-200 bg-[#f9fafb] rounded-2xl hover:shadow-lg hover:border-blue-200 transition-all cursor-default overflow-hidden group my-[20px] p-[20px]"
                                        styles={{ body: { padding: 0 } }}
                                    >
                                        <div className="p-5 border-b border-gray-100 bg-[#f9fafb] flex justify-between items-start">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-800 m-0 capitalize truncate max-w-[200px]" title={log.foodName}>
                                                    {log.foodName}
                                                </h3>
                                                <Text type="secondary" className="text-sm font-medium mt-1 block">
                                                    {new Date(log.dateConsumed).toLocaleString(undefined, {
                                                        weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                    })}
                                                </Text>
                                            </div>
                                            <div className="bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-full shadow-sm flex items-center">
                                                <FireOutlined className="mr-1.5 opacity-80" /> {log.calories} kcal
                                            </div>
                                        </div>

                                        <div className="p-5 bg-white grid grid-cols-3 gap-4 divide-x divide-gray-100">
                                            <div className="text-center px-3">
                                                <div className="text-red-500 text-xs font-bold uppercase tracking-wider mb-2 flex justify-center items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                                                    <ThunderboltOutlined /> Pro
                                                </div>
                                                <div className="text-gray-800 font-bold text-xl">{log.protein}g</div>
                                            </div>
                                            <div className="text-center px-3">
                                                <div className="text-yellow-600 text-xs font-bold uppercase tracking-wider mb-2 flex justify-center items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                                                    <CoffeeOutlined /> Crb
                                                </div>
                                                <div className="text-gray-800 font-bold text-xl">{log.carbs}g</div>
                                            </div>
                                            <div className="text-center px-3">
                                                <div className="text-stone-500 text-xs font-bold uppercase tracking-wider mb-2 flex justify-center items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                                                    <ExperimentOutlined /> Fat
                                                </div>
                                                <div className="text-gray-800 font-bold text-xl">{log.fat}g</div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </Card>
                </Col>

                <Col xs={24} xl={8}>
                    <div className="xl:sticky top-6">
                        <FoodAnalyzer onAnalyzed={handleAnalyzed} />
                    </div>
                </Col>
            </Row>
        </div>
    );
}
