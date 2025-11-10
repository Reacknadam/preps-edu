import React, { useState } from 'react';
import Button from './ui/Button';
import { generateProgressReport, ProgressReport } from '../services/progressReporter';
import { User } from '../types';
import { TrendingUp, TrendingDown, CheckCircle, BarChart } from 'lucide-react';

interface ProgressReportProps {
    user: User;
}

const ProgressReport: React.FC<ProgressReportProps> = ({ user }) => {
    const [report, setReport] = useState<ProgressReport | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerateReport = async () => {
        setIsLoading(true);
        setReport(null);
        try {
            const result = await generateProgressReport(user);
            setReport(result);
        } catch (error) {
            console.error(error);
        }
        setIsLoading(false);
    };

    return (
        <div className="max-w-3xl mx-auto p-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark">Rapport de Progrès Hebdomadaire</h2>
                <p className="text-lg text-brand-gray-700 mt-2">Analysez vos performances et obtenez des conseils de l'IA pour vous améliorer.</p>
            </div>

            {!report && (
                <div className="text-center">
                    <Button onClick={handleGenerateReport} disabled={isLoading} size="lg">
                        <BarChart className="mr-2"/>
                        {isLoading ? "Génération du rapport..." : "Générer mon rapport"}
                    </Button>
                </div>
            )}

            {isLoading && (
                 <div className="text-center mt-8">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-blue mx-auto"></div>
                </div>
            )}

            {report && (
                <div className="bg-white p-6 rounded-xl shadow-lg border space-y-6">
                    <div>
                        <h3 className="text-xl font-bold mb-2">Résumé de la semaine</h3>
                        <p>{report.summary}</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                           <h4 className="font-bold text-lg mb-2 flex items-center"><TrendingUp className="mr-2 text-green-600"/>Points Forts</h4>
                           <ul className="list-disc list-inside">
                               {report.strengths.map((s, i) => <li key={i}>{s}</li>)}
                           </ul>
                        </div>
                         <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                           <h4 className="font-bold text-lg mb-2 flex items-center"><TrendingDown className="mr-2 text-red-600"/>Axes d'Amélioration</h4>
                           <ul className="list-disc list-inside">
                               {report.areasForImprovement.map((a, i) => <li key={i}>{a}</li>)}
                           </ul>
                        </div>
                    </div>

                    <div className="bg-brand-blue-light/10 p-4 rounded-lg border border-brand-blue-light/30">
                         <h4 className="font-bold text-lg mb-2 flex items-center"><CheckCircle className="mr-2 text-brand-blue"/>Recommandations pour la semaine prochaine</h4>
                         <p>{report.recommendations}</p>
                    </div>

                    <div className="text-center pt-4">
                        <Button onClick={() => setReport(null)} variant="secondary">Générer un nouveau rapport</Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProgressReport;
