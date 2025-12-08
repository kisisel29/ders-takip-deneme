import React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, School, BookOpen, ChevronRight } from "lucide-react";
import type { StudentWithParent } from "@/types/database";

interface StudentCardProps {
  student: StudentWithParent;
}

export function StudentCard({ student }: StudentCardProps) {
  const initials = `${student.first_name[0]}${student.last_name[0]}`.toUpperCase();
  
  return (
    <Link to={`/teacher/students/${student.id}`}>
      <Card className="group hover:shadow-lg hover:border-primary/30 transition-all duration-200 cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-12 h-12 border-2 border-primary/20 group-hover:border-primary/40 transition-colors">
              <AvatarFallback className="bg-primary/10 text-primary font-display font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-display font-semibold text-foreground truncate">
                  {student.first_name} {student.last_name}
                </h3>
                {!student.is_active && (
                  <Badge variant="secondary" className="text-xs">Pasif</Badge>
                )}
              </div>
              
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {student.grade_level && (
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {student.grade_level}
                  </span>
                )}
                {student.school_name && (
                  <span className="flex items-center gap-1">
                    <School className="w-3.5 h-3.5" />
                    {student.school_name}
                  </span>
                )}
                {student.parent?.full_name && (
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {student.parent.full_name}
                  </span>
                )}
              </div>
            </div>
            
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
