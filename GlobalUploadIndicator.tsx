import React, { useState, useMemo } from 'react';
import { Loader2, CheckCircle, AlertTriangle, X, ChevronUp, ChevronDown, Video, Image as ImageIcon } from 'lucide-react';

export interface UploadTask {
    id: string;
    fileName: string;
    fileSize: number;
    progress: number;
    status: 'uploading' | 'success' | 'error';
    error?: string;
    submissionId: string;
}

interface GlobalUploadIndicatorProps {
    tasks: UploadTask[];
    onDismissTask: (taskId: string) => void;
}

const formatFileSize = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const TaskItem: React.FC<{ task: UploadTask; onDismiss: () => void }> = ({ task, onDismiss }) => {
    const isVideo = /\.(mp4|mov|avi|mkv|webm)$/i.test(task.fileName);
    
    return (
        <div className="flex items-center space-x-3 p-2 rounded-lg bg-white/5">
            <div className="flex-shrink-0 w-8 h-8 bg-black/20 rounded flex items-center justify-center">
                {isVideo ? <Video size={18} className="text-purple-400" /> : <ImageIcon size={18} className="text-green-400" />}
            </div>
            <div className="flex-grow overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{task.fileName}</p>
                <div className="flex items-center space-x-2 text-xs text-gray-400">
                     <span>{formatFileSize(task.fileSize)}</span>
                     {task.status === 'error' && <span className="text-red-400 truncate">{task.error}</span>}
                </div>
                {task.status === 'uploading' && (
                     <div className="w-full bg-gray-600 rounded-full h-1.5 mt-1 overflow-hidden">
                        <div className="bg-blue-500 h-1.5 rounded-full shimmer" style={{ width: `${task.progress}%` }}></div>
                    </div>
                )}
            </div>
            <div className="flex-shrink-0">
                 {task.status === 'uploading' && <Loader2 size={20} className="animate-spin text-blue-400" />}
                 {task.status === 'success' && <CheckCircle size={20} className="text-green-400" />}
                 {task.status === 'error' && <AlertTriangle size={20} className="text-red-400" />}
            </div>
             {(task.status === 'success' || task.status === 'error') && (
                <button onClick={onDismiss} className="p-1 rounded-full text-gray-500 hover:bg-white/10 hover:text-white transition-colors">
                    <X size={16} />
                </button>
            )}
        </div>
    );
};

const GlobalUploadIndicator: React.FC<GlobalUploadIndicatorProps> = ({ tasks, onDismissTask }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const { uploadingCount, overallProgress, hasError } = useMemo(() => {
        const activeTasks = tasks.filter(t => t.status === 'uploading');
        const totalSize = activeTasks.reduce((sum, t) => sum + t.fileSize, 0);
        const totalUploaded = activeTasks.reduce((sum, t) => sum + (t.fileSize * t.progress / 100), 0);
        
        return {
            uploadingCount: activeTasks.length,
            overallProgress: totalSize > 0 ? (totalUploaded / totalSize) * 100 : 0,
            hasError: tasks.some(t => t.status === 'error'),
        };
    }, [tasks]);

    const summaryText = () => {
        if (hasError) return "Some uploads failed";
        if (uploadingCount > 0) return `Uploading ${uploadingCount} item${uploadingCount > 1 ? 's' : ''}...`;
        return "Uploads complete";
    };

    if (tasks.length === 0) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 p-2 pointer-events-none">
           <div className={`bg-[#2c2d55]/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-700/50 pointer-events-auto transition-all duration-300 ease-in-out ${isExpanded ? 'mb-20' : ''}`}>
               <div className="p-3 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            {uploadingCount > 0 && !hasError && <Loader2 size={20} className="animate-spin text-blue-400"/>}
                            {hasError && <AlertTriangle size={20} className="text-red-400" />}
                            {!hasError && uploadingCount === 0 && <CheckCircle size={20} className="text-green-400" />}
                            <span className="font-semibold text-white">{summaryText()}</span>
                        </div>
                        <button className="p-1 rounded-full text-gray-400 hover:text-white">
                            {isExpanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                        </button>
                    </div>
                    {uploadingCount > 0 && !hasError && (
                         <div className="w-full bg-gray-600 rounded-full h-1 mt-2 overflow-hidden">
                            <div className="bg-blue-500 h-1 rounded-full shimmer" style={{ width: `${overallProgress}%` }}></div>
                        </div>
                    )}
               </div>

               {isExpanded && (
                    <div className="p-3 border-t border-gray-700/50 max-h-60 overflow-y-auto space-y-2">
                        {tasks.map(task => (
                            <TaskItem key={task.id} task={task} onDismiss={() => onDismissTask(task.id)} />
                        ))}
                    </div>
               )}
           </div>
        </div>
    );
};

export default GlobalUploadIndicator;