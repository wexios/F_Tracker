import { useState } from 'react';
import { Typography, Upload, Button, Card, Row, Col, Alert, Tag, Divider } from 'antd';
import { InboxOutlined, FireOutlined, ExperimentOutlined, ThunderboltOutlined, CoffeeOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';

const { Title, Text } = Typography;
const { Dragger } = Upload;

interface NutritionData {
    calories: number;
    fat: string;
    protein: string;
    sugar: string;
    carbs: string;
    vitamins: string[];
}

interface Props {
    onAnalyzed?: () => void;
}

export default function FoodAnalyzer({ onAnalyzed }: Props) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [analysis, setAnalysis] = useState<NutritionData | null>(null);
    const [error, setError] = useState<string | null>(null);

    const uploadProps: UploadProps = {
        name: 'file',
        multiple: false,
        showUploadList: false,
        beforeUpload: (file) => {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setAnalysis(null);
            setError(null);
            return false; // Prevent auto upload
        },
        onDrop(e) {
            console.log('Dropped files', e.dataTransfer.files);
        },
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', selectedFile);

        const dbUserId = localStorage.getItem('db_user_id');
        if (dbUserId) {
            formData.append('userId', dbUserId);
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/Analysis', {
                method: 'POST',
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: formData,
            });

            if (!response.ok) {
                const errorText = await response.text();
                let errorMessage = response.statusText;
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMessage = errorJson.message || errorJson.error || errorText;
                } catch {
                    errorMessage = errorText || response.statusText;
                }
                throw new Error(errorMessage);
            }

            const data: NutritionData = await response.json();
            setAnalysis(data);
            onAnalyzed?.();
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to analyze the image. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const resetAnalyzer = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setAnalysis(null);
        setError(null);
    };

    return (
        <Card className="shadow-sm border-gray-100 rounded-xl max-w-2xl mx-auto" styles={{ body: { padding: '24px' } }}>
            <div className="text-center mb-6">
                <Title level={3} className="!mb-2 flex items-center justify-center gap-2">
                    <ExperimentOutlined className="text-blue-500" /> AI Food Analyzer
                </Title>
                <Text type="secondary">Snap a photo of your meal for instant nutritional insights</Text>
            </div>

            {error && (
                <Alert
                    message="Analysis Failed"
                    description={error}
                    type="error"
                    showIcon
                    className="mb-6 rounded-lg"
                    closable
                    onClose={() => setError(null)}
                />
            )}

            {!analysis ? (
                <div className="space-y-6">
                    {!previewUrl ? (
                        <Dragger {...uploadProps} className="rounded-xl border-dashed border-2 hover:border-blue-500 transition-colors bg-gray-50/50">
                            <p className="ant-upload-drag-icon pt-4">
                                <InboxOutlined className="text-blue-500 opacity-80" />
                            </p>
                            <p className="ant-upload-text font-medium text-gray-700">Click or drag image to this area to analyze</p>
                            <p className="ant-upload-hint text-gray-500 px-4 pb-4">
                                Support for a single upload of food items. High quality images yield more accurate analysis.
                            </p>
                        </Dragger>
                    ) : (
                        <div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-inner group">
                            <img
                                src={previewUrl}
                                alt="Food Preview"
                                className="w-full h-64 object-cover"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Button type="primary" onClick={() => setPreviewUrl(null)} ghost className="border-white text-white hover:!bg-white/20">
                                    Change Image
                                </Button>
                            </div>
                        </div>
                    )}

                    <Button
                        type="primary"
                        size="large"
                        onClick={handleUpload}
                        disabled={!selectedFile}
                        loading={loading}
                        className="w-full h-12 text-base font-semibold rounded-lg shadow-md shadow-blue-500/20"
                        icon={<CheckCircleOutlined />}
                    >
                        {loading ? 'Analyzing with AI...' : 'Analyze Food'}
                    </Button>
                </div>
            ) : (
                <div className="animation-fade-in">
                    <div className="flex justify-between items-center mb-4">
                        <Title level={4} className="!m-0 text-green-600">
                            <CheckCircleOutlined className="mr-2" /> Analysis Complete
                        </Title>
                        <Button type="link" onClick={resetAnalyzer} className="pe-0">
                            Analyze Another
                        </Button>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 mb-6 border border-blue-100">
                        <div className="flex justify-center mb-6">
                            <div className="text-center">
                                <Text type="secondary" className="uppercase tracking-wider text-xs font-bold block mb-1">Estimated Calories</Text>
                                <div className="flex items-center justify-center text-4xl font-extrabold text-blue-600">
                                    <FireOutlined className="mr-2 text-orange-500" />
                                    {analysis.calories} <span className="text-lg text-blue-400 ml-1 font-medium">kcal</span>
                                </div>
                            </div>
                        </div>

                        <Divider className="my-4 border-blue-200" />

                        <Row gutter={[16, 16]}>
                            <Col xs={12} sm={6}>
                                <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-gray-50">
                                    <Text type="secondary" className="text-xs uppercase font-bold block mb-1">Protein</Text>
                                    <Text className="text-lg font-bold text-gray-800 flex justify-center items-center gap-1">
                                        <ThunderboltOutlined className="text-red-400 text-sm" /> {analysis.protein}
                                    </Text>
                                </div>
                            </Col>
                            <Col xs={12} sm={6}>
                                <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-gray-50">
                                    <Text type="secondary" className="text-xs uppercase font-bold block mb-1">Carbs</Text>
                                    <Text className="text-lg font-bold text-gray-800 flex justify-center items-center gap-1">
                                        <CoffeeOutlined className="text-yellow-500 text-sm" /> {analysis.carbs}
                                    </Text>
                                </div>
                            </Col>
                            <Col xs={12} sm={6}>
                                <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-gray-50">
                                    <Text type="secondary" className="text-xs uppercase font-bold block mb-1">Fat</Text>
                                    <Text className="text-lg font-bold text-gray-800 flex justify-center items-center gap-1">
                                        <ExperimentOutlined className="text-stone-400 text-sm" /> {analysis.fat}
                                    </Text>
                                </div>
                            </Col>
                            <Col xs={12} sm={6}>
                                <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-gray-50">
                                    <Text type="secondary" className="text-xs uppercase font-bold block mb-1">Sugar</Text>
                                    <Text className="text-lg font-bold text-gray-800">{analysis.sugar}</Text>
                                </div>
                            </Col>
                        </Row>
                    </div>

                    {analysis.vitamins.length > 0 && (
                        <div>
                            <Text type="secondary" className="uppercase tracking-wider text-xs font-bold block mb-3">Detected Vitamins & Minerals</Text>
                            <div className="flex flex-wrap gap-2">
                                {analysis.vitamins.map((vitamin, idx) => (
                                    <Tag key={idx} color="green" className="rounded-full px-3 py-1 font-medium m-0 border-0 bg-green-50 text-green-700">
                                        {vitamin}
                                    </Tag>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </Card>
    );
}
