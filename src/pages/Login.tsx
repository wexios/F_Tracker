import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { Button, Typography, Row, Col, Alert } from 'antd';
import { GoogleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function Login() {
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleGoogleLogin = async () => {
        try {
            setLoading(true);
            setError(null);

            const result = await signInWithPopup(auth, googleProvider);
            const credential = GoogleAuthProvider.credentialFromResult(result);
            const googleIdToken = credential?.idToken;

            if (!googleIdToken) {
                throw new Error('Could not retrieve Google credential. Please try again.');
            }

            const res = await fetch('/api/Auth/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken: googleIdToken }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Authentication failed. Please try again.');
            }

            const { token, userId, email, name } = await res.json();

            localStorage.setItem('token', token);
            localStorage.setItem('db_user_id', userId.toString());
            localStorage.setItem('user', JSON.stringify({ name, email }));

            navigate('/dashboard');
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to log in. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Row className="min-h-screen -m-6 -mt-6"> {/* Negative margin to offset Layout padding if any */}
            {/* Left side Image - hidden on small screens */}
            <Col xs={0} md={12} lg={12} className="relative hidden md:block">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: 'url("https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2000&auto=format&fit=crop")',
                    }}
                >
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute bottom-10 left-10 text-white z-10 max-w-lg">
                        <Title level={1} style={{ color: 'white' }}>Track Your Nutrition</Title>
                        <Text style={{ color: '#e5e7eb', fontSize: '1.25rem' }}>
                            Achieve your health goals with intelligent food tracking and analysis powered by AI.
                        </Text>
                    </div>
                </div>
            </Col>

            {/* Right side Login Form */}
            <Col xs={24} md={12} lg={12} className="flex items-center justify-center bg-gray-50">
                <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
                    <div className="text-center mb-8">
                        <Title level={2} className="!text-blue-600 !mb-2">Welcome Back</Title>
                        <Text type="secondary" className="text-base">
                            Sign in to continue to FitTracker
                        </Text>
                    </div>

                    {error && (
                        <Alert
                            message="Login Failed"
                            description={error}
                            type="error"
                            showIcon
                            className="mb-6"
                        />
                    )}

                    <Button
                        type="primary"
                        size="large"
                        icon={<GoogleOutlined />}
                        className="w-full flex items-center justify-center font-semibold !bg-white !text-gray-700 !border-gray-300 hover:!bg-gray-50 hover:!border-blue-500 hover:!text-blue-600 transition-all !h-12 !text-base"
                        onClick={handleGoogleLogin}
                        loading={loading}
                    >
                        Sign in with Google
                    </Button>

                    <div className="mt-8 text-center">
                        <Text type="secondary" className="text-sm">
                            By signing in, you agree to our Terms of Service and Privacy Policy.
                        </Text>
                    </div>
                </div>
            </Col>
        </Row>
    );
}
