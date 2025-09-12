import { MessageSquare, X, Search, Settings, Upload, File } from "lucide-react"
import { SidebarMenuButton, SidebarMenu, SidebarMenuItem, SidebarGroup, SidebarGroupLabel, SidebarGroupContent } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useStore } from '@nanostores/react'
import { $uploadedFiles, aiChatActions } from '@/state/ai-chat'
import { useRef, useCallback, useState, useEffect } from 'react'
import { nanoid } from 'nanoid'
import { API_CONFIG } from '@/lib/api-config'
import { useDebounce } from '@/hooks/use-debounce'

export interface AIPanelProps {
    isLoading?: boolean;
    hasConversations?: boolean;
    chatId?: string | number;
}

const ConversationSkeleton = () => (
    <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 p-3">
                <div className="w-4 h-4 bg-muted animate-pulse rounded flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0 space-y-1">
                    <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                    <div className="h-3 bg-muted animate-pulse rounded w-1/3" />
                </div>
            </div>
        ))}
    </div>
);

const EmptyConversations = () => (
    <div className="text-center py-8 px-4">
        <MessageSquare className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground mb-1">No conversations yet</p>
        <p className="text-xs text-muted-foreground/75">Start a new chat to see it here</p>
    </div>
);

const RecentChats = ({ isLoading, hasConversations }: { isLoading?: boolean; hasConversations?: boolean }) => {
    if (isLoading) {
        return <ConversationSkeleton />;
    }
    
    if (!hasConversations) {
        return <EmptyConversations />;
    }
    const chats = [
        {
            id: 'uuid-1',
            isActive: true,
            title: 'Creating Lexa the ultimate AI client',
            timestamp: '2m ago'
        },
        {
            id: 'uuid-2',
            isActive: false,
            title: 'React component optimization',
            timestamp: '1h ago'
        },
        {
            id: 'uuid-3',
            isActive: false,
            title: 'Database schema design',
            timestamp: '3h ago'
        },
        {
            id: 'uuid-4',
            isActive: false,
            title: 'API integration help',
            timestamp: '1d ago'
        },
        {
            id: 'uuid-5',
            isActive: false,
            title: 'TypeScript best practices',
            timestamp: '2d ago'
        }
    ]

    return (
        <SidebarMenu>
            {chats.map((chat) => (
                <SidebarMenuItem key={chat.id}>
                    <SidebarMenuButton
                        tooltip={chat.title}
                        asChild
                        isActive={chat.isActive}
                        className="h-auto p-3"
                    >
                        <a 
                            href={`/chat/${chat.id}`} 
                            className="flex items-start gap-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
                        >
                            <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{chat.title}</p>
                                <p className="text-xs text-muted-foreground">{chat.timestamp}</p>
                            </div>
                        </a>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
    )
}

// Mock conversations data (in production, this would come from API)
const mockConversations = [
    { 
        id: 'uuid-1', 
        isActive: true, 
        title: 'Creating Lexa the ultimate AI client', 
        timestamp: '2m ago',
        preview: 'I need help building a modern chat interface with AI capabilities...',
        tags: ['development', 'ai', 'ui', 'react']
    },
    { 
        id: 'uuid-2', 
        isActive: false, 
        title: 'React component optimization', 
        timestamp: '1h ago',
        preview: 'Can you help me optimize these React components for better performance?',
        tags: ['react', 'optimization', 'performance', 'components']
    },
    { 
        id: 'uuid-3', 
        isActive: false, 
        title: 'Database schema design', 
        timestamp: '3h ago',
        preview: 'I need to design a database schema for a legal document management...',
        tags: ['database', 'schema', 'design', 'legal']
    },
    { 
        id: 'uuid-4', 
        isActive: false, 
        title: 'API integration help', 
        timestamp: '1d ago',
        preview: 'How do I integrate this third-party API into my application?',
        tags: ['api', 'integration', 'third-party', 'help']
    },
    { 
        id: 'uuid-5', 
        isActive: false, 
        title: 'TypeScript best practices', 
        timestamp: '2d ago',
        preview: 'What are the current TypeScript best practices for large applications?',
        tags: ['typescript', 'best-practices', 'large-apps', 'development']
    },
    {
        id: 'uuid-6',
        isActive: false,
        title: 'Legal contract analysis',
        timestamp: '3d ago',
        preview: 'Please review this employment contract and highlight key clauses...',
        tags: ['legal', 'contract', 'analysis', 'employment']
    },
    {
        id: 'uuid-7',
        isActive: false,
        title: 'CSS Grid layout help',
        timestamp: '1w ago',
        preview: 'I need help creating a responsive grid layout using CSS Grid...',
        tags: ['css', 'grid', 'layout', 'responsive']
    },
    {
        id: 'uuid-8',
        isActive: false,
        title: 'Node.js authentication system',
        timestamp: '1w ago',
        preview: 'Building a secure authentication system with JWT tokens...',
        tags: ['nodejs', 'authentication', 'jwt', 'security']
    }
];

export const AIPanel = ({ isLoading = false, hasConversations = true, chatId }: AIPanelProps) => {
    const uploadedFiles = useStore($uploadedFiles);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredChats, setFilteredChats] = useState<any[]>(mockConversations);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const formatFileSize = (bytes: number) => {
        const mb = bytes / (1024 * 1024);
        return mb < 1 ? `${(bytes / 1024).toFixed(0)} KB` : `${mb.toFixed(1)} MB`;
    };

    const formatUploadTime = (date: Date) => {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d ago`;
    };

    const handleFileUpload = useCallback(async (files: FileList | File[]) => {
        if (!API_CONFIG.FEATURES.FILE_UPLOAD_ENABLED) {
            console.warn('File upload is not enabled');
            return;
        }

        if (!chatId) {
            console.warn('Chat ID is required for file upload');
            return;
        }

        const fileArray = Array.from(files);
        
        for (const file of fileArray) {
            const formData = new FormData();
            formData.append('file', file);
            
            try {
                const response = await fetch(`${API_CONFIG.AI.BASE_URL}${API_CONFIG.AI.ENDPOINTS.UPLOAD}/123?chat_id=${chatId}`, {
                    method: 'POST',
                    body: formData,
                });
                
                if (response.ok) {
                    const result = await response.json();
                    console.log('File uploaded successfully:', file.name);
                    
                    const uploadedFile = {
                        id: nanoid(),
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        uploadedAt: new Date(),
                        url: result.file_url
                    };

                    aiChatActions.addUploadedFile(uploadedFile);
                } else {
                    console.error('File upload failed:', file.name, response.status);
                }
            } catch (error) {
                console.error('Error uploading file:', file.name, error);
            }
        }
    }, [chatId]);

    const handleUploadClick = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFileUpload(files);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [handleFileUpload]);

    // Debounced search function
    const performSearch = useCallback((query: string) => {
        if (!query.trim()) {
            setFilteredChats(mockConversations);
            return;
        }

        const filtered = mockConversations.filter(chat => {
            const searchTerm = query.toLowerCase();
            return (
                chat.title.toLowerCase().includes(searchTerm) ||
                chat.preview.toLowerCase().includes(searchTerm) ||
                chat.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        });

        setFilteredChats(filtered);
        setSelectedIndex(0);
    }, []);

    const debouncedSearch = useDebounce(performSearch, 300);

    const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchQuery(value);
        debouncedSearch(value);
    }, [debouncedSearch]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!searchInputRef.current || document.activeElement !== searchInputRef.current) {
                return;
            }

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => Math.min(prev + 1, filteredChats.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => Math.max(prev - 1, 0));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredChats[selectedIndex]) {
                    window.location.href = `/chat/${filteredChats[selectedIndex].id}`;
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setSearchQuery('');
                setFilteredChats(mockConversations);
                searchInputRef.current?.blur();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [filteredChats, selectedIndex]);

    // Reset selected index when filtered chats change
    useEffect(() => {
        setSelectedIndex(0);
    }, [filteredChats]);

    return (
        <div className="w-80 h-full bg-background/95 backdrop-blur-sm flex flex-col rounded-tl-lg">
            {/* Header */}
            <div className="border-b bg-muted/30 py-2 rounded-tl-lg">
                <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            ref={searchInputRef}
                            value={searchQuery}
                            onChange={handleSearchChange}
                            placeholder="Search conversations..."
                            className="pl-9 h-8 text-sm bg-background/80"
                            aria-label="Search conversations"
                        />
                    </div>
                    <Button 
                        size="icon" 
                        variant="ghost" 
                        className="w-8 h-8 hover:bg-background/80"
                        aria-label="Settings"
                    >
                        <Settings className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Conversations Section */}
            <div className="flex-1 overflow-hidden max-h-[40vh]-">
                <div className="h-full flex flex-col">
                    <div className="px-4 py-3 border-b bg-muted/20">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Recent Conversations
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto scrollbar-hidden">
                        <div className="p-4-0">
                            {isLoading ? (
                                <ConversationSkeleton />
                            ) : !hasConversations ? (
                                <EmptyConversations />
                            ) : filteredChats.length === 0 && searchQuery ? (
                                <div className="text-center py-8 px-4">
                                    <MessageSquare className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                                    <p className="text-sm text-muted-foreground mb-1">No conversations found</p>
                                    <p className="text-xs text-muted-foreground/75">Try searching with different keywords</p>
                                </div>
                            ) : (
                                <div className="space-y-1-">
                                    {filteredChats.map((chat, index) => (
                                        <a
                                            key={chat.id}
                                            href={`/chat/${chat.id}`}
                                            className={`block p-2 px-4 border-b rounded-md hover:bg-secondary transition-colors ${
                                                chat.isActive ? 'bg-secondary' : ''
                                            } ${
                                                selectedIndex === index && searchInputRef.current && document.activeElement === searchInputRef.current ? 'bg-accent' : ''
                                            }`}
                                        >
                                            <div className="flex items-start gap-2">
                                                <MessageSquare className="w-4 h-4 mt-1 flex-shrink-0 text-muted-foreground" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate mb-0.5">{chat.title}</p>
                                                    <p className="text-xs text-muted-foreground truncate leading-tight">{chat.preview}</p>
                                                    <p className="text-xs text-muted-foreground/70 mt-0.5">{chat.timestamp}</p>
                                                </div>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Sources Section */}
            <div className="hidden border-t bg-muted/10">
                <div className="px-4 py-3 border-b bg-muted/20">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Sources
                    </h3>
                </div>
                <div className="p-3 min-h-[280px] overflow-y-auto scrollbar-hidden space-y-4">
                    {/* Upload Area - More compact */}
                    <div 
                        className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 text-center hover:border-primary/50 hover:bg-muted/20 transition-all duration-200 cursor-pointer group"
                        tabIndex={0}
                        role="button"
                        aria-label="Upload files"
                        onClick={handleUploadClick}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleUploadClick();
                            }
                        }}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            className="hidden"
                            onChange={handleFileInputChange}
                            accept=".pdf,.doc,.docx,.txt,.md,.csv,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif"
                        />
                        <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2 group-hover:text-primary transition-colors" />
                        <p className="text-sm font-medium text-foreground mb-0.5">
                            Drop files here
                        </p>
                        <p className="text-xs text-muted-foreground">
                            or click to browse
                        </p>
                    </div>
                    
                    {/* File List - Better spacing */}
                    <div className="space-y-2">
                        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                            Uploaded Files
                        </h4>
                        {uploadedFiles.length === 0 ? (
                            <div className="text-center py-4">
                                <p className="text-sm text-muted-foreground">No files uploaded yet</p>
                                <p className="text-xs text-muted-foreground/75">Drop files above to get started</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {uploadedFiles.map((file) => (
                                    <div key={file.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-colors border">
                                        <File className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{file.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatFileSize(file.size)} • {formatUploadTime(file.uploadedAt)}
                                            </p>
                                        </div>
                                        <Button 
                                            size="icon" 
                                            variant="ghost" 
                                            className="w-7 h-7 hover:bg-destructive/20 hover:text-destructive transition-colors"
                                            aria-label={`Remove ${file.name}`}
                                            onClick={() => aiChatActions.removeUploadedFile(file.id)}
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}