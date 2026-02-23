import { Link } from 'react-router-dom';
import { Typography, Button, Row, Col } from 'antd';
import { ArrowRightOutlined, LineChartOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export default function Home() {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-24">
            <Row align="middle" gutter={[48, 48]} className="min-h-[60vh]">
                <Col xs={24} lg={12} className="flex flex-col justify-center">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-blue-600 font-semibold mb-6 w-max">
                        <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
                        AI-Powered Nutrition Tracking
                    </div>

                    <Title className="!text-5xl lg:!text-6xl !font-extrabold !leading-tight !text-gray-900 !mb-6">
                        Take Control of Your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                            Health Journey
                        </span>
                    </Title>

                    <Paragraph className="!text-xl !text-gray-600 !mb-10 !leading-relaxed max-w-2xl">
                        Effortlessly log meals, analyze nutritional content with advanced AI, and track your progress to reach your fitness goals faster and smarter.
                    </Paragraph>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link to="/login">
                            <Button
                                type="primary"
                                size="large"
                                className="h-14 px-8 text-lg font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/30 w-full sm:w-auto"
                                icon={<ArrowRightOutlined />}
                                iconPosition="end"
                            >
                                Get Started Free
                            </Button>
                        </Link>
                        <Link to="/dashboard">
                            <Button
                                size="large"
                                className="h-14 px-8 text-lg font-semibold rounded-xl w-full sm:w-auto transition-colors"
                                icon={<LineChartOutlined />}
                            >
                                View Dashboard
                            </Button>
                        </Link>
                    </div>

                    <div className="mt-12 flex items-center gap-6 text-gray-500 text-sm font-medium">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            Smart Analysis
                        </div>
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            Detailed History
                        </div>
                    </div>
                </Col>

                <Col xs={24} lg={12}>
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-white border border-gray-100 p-2">
                        <img
                            src="https://images.unsplash.com/photo-1498837167922-41c46b66c079?q=80&w=2000&auto=format&fit=crop"
                            alt="Healthy food bowl"
                            className="w-full h-auto rounded-xl object-cover"
                            style={{ aspectRatio: '4/3' }}
                        />

                        {/* Floating abstract element */}
                        <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-gray-100 hidden md:block animate-bounce" style={{ animationDuration: '3s' }}>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                                    <LineChartOutlined className="text-2xl" />
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 font-medium">Daily Goal</div>
                                    <div className="text-xl font-bold text-gray-900">85% Reached</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Col>
            </Row>
        </div>
    );
}
