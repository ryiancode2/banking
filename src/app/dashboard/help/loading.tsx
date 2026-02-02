import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Loading() {
    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
            <div className="space-y-2">
                <Skeleton className="h-9 w-48" />
                <Skeleton className="h-4 w-96" />
            </div>

            <Card className="border-border bg-accent/5">
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <Skeleton className="w-12 h-12 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-5 w-40" />
                                <Skeleton className="h-4 w-64" />
                            </div>
                        </div>
                        <Skeleton className="h-10 w-40 rounded-md" />
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                    <Card key={i} className="border-border">
                        <CardContent className="p-4 text-center space-y-3">
                            <Skeleton className="h-8 w-8 mx-auto" />
                            <Skeleton className="h-4 w-32 mx-auto" />
                            <Skeleton className="h-3 w-40 mx-auto" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="space-y-4">
                <div className="flex gap-2 bg-muted p-1 rounded-lg w-full max-w-sm">
                    <Skeleton className="h-9 flex-1 rounded-md" />
                    <Skeleton className="h-9 flex-1 rounded-md" />
                </div>

                <Card className="border-border">
                    <CardHeader>
                        <Skeleton className="h-6 w-56" />
                        <Skeleton className="h-4 w-80" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="py-4 border-b last:border-0 border-border">
                                <div className="flex items-center justify-between mb-2">
                                    <Skeleton className="h-5 w-2/3" />
                                    <Skeleton className="h-4 w-4" />
                                </div>
                                <Skeleton className="h-4 w-full opacity-50" />
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
