import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, theme } from 'antd';
import {
    HomeOutlined,
    DashboardOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    GithubOutlined
} from '@ant-design/icons';

const { Header, Sider, Content, Footer } = Layout;

export default function AppLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();
    const location = useLocation();

    const menuItems = [
        {
            key: '/',
            icon: <HomeOutlined />,
            label: <Link to="/">Home</Link>,
        },
        {
            key: '/dashboard',
            icon: <DashboardOutlined />,
            label: <Link to="/dashboard">Dashboard</Link>,
        },
    ];

    return (
        <Layout className="min-h-screen">
            <Sider trigger={null} collapsible collapsed={collapsed} theme="light" className="shadow-md z-10">
                <div className="flex items-center justify-center h-16 m-4 font-bold text-xl text-blue-600">
                    {!collapsed ? 'FitTracker' : 'FT'}
                </div>
                <Menu
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                />
            </Sider>
            <Layout>
                <Header style={{ padding: 0, background: colorBgContainer }} className="flex justify-between items-center shadow-sm z-0">
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            fontSize: '16px',
                            width: 64,
                            height: 64,
                        }}
                    />
                    <div className="pr-6">
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-gray-500 hover:text-black">
                            <GithubOutlined className="text-xl" />
                        </a>
                    </div>
                </Header>
                <Content className="m-6 p-6 min-h-[280px]" style={{ background: colorBgContainer, borderRadius: borderRadiusLG }}>
                    <Outlet />
                </Content>
                <Footer className="text-center text-gray-500 bg-transparent">
                    FitTracker ©{new Date().getFullYear()} Build with 💙 and Ant Design
                </Footer>
            </Layout>
        </Layout>
    );
}
