
import { z, type ZodType } from "zod";

import catalogData from "@/data/catalog.json";

// ============================================
// MATHEMATICS TOPICS
// ============================================

// Mathematics Grade 11 - Unit 7
import mathematicsG11U7T1 from "@/data/topics/mathematics/mathematics-g11-u7-t1.json";
import mathematicsG11U7T2 from "@/data/topics/mathematics/mathematics-g11-u7-t2.json";
import mathematicsG11U7T3 from "@/data/topics/mathematics/mathematics-g11-u7-t3.json";
import mathematicsG11U7T4 from "@/data/topics/mathematics/mathematics-g11-u7-t4.json";
import mathematicsG11U7T5 from "@/data/topics/mathematics/mathematics-g11-u7-t5.json";
import mathematicsG11U7T6 from "@/data/topics/mathematics/mathematics-g11-u7-t6.json";
import mathematicsG11U7T7 from "@/data/topics/mathematics/mathematics-g11-u7-t7.json";
import mathematicsG11U7T8 from "@/data/topics/mathematics/mathematics-g11-u7-t8.json";
import mathematicsG11U7T9 from "@/data/topics/mathematics/mathematics-g11-u7-t9.json";
import mathematicsG11U7T10 from "@/data/topics/mathematics/mathematics-g11-u7-t10.json";

import mathematicsG12U1T1 from "@/data/topics/mathematics/mathematics-g12-u1-t1.json";
import mathematicsG12U1T2 from "@/data/topics/mathematics/mathematics-g12-u1-t2.json";
import mathematicsG12U1T3 from "@/data/topics/mathematics/mathematics-g12-u1-t3.json";
import mathematicsG12U1T4 from "@/data/topics/mathematics/mathematics-g12-u1-t4.json";
import mathematicsG12U1T5 from "@/data/topics/mathematics/mathematics-g12-u1-t5.json";
import mathematicsG12U1T6 from "@/data/topics/mathematics/mathematics-g12-u1-t6.json";
import mathematicsG12U1T7 from "@/data/topics/mathematics/mathematics-g12-u1-t7.json";
import mathematicsG12U1T8 from "@/data/topics/mathematics/mathematics-g12-u1-t8.json";
import mathematicsG12U1T9 from "@/data/topics/mathematics/mathematics-g12-u1-t9.json";
import mathematicsG12U1T10 from "@/data/topics/mathematics/mathematics-g12-u1-t10.json";
import mathematicsG12U1T11 from "@/data/topics/mathematics/mathematics-g12-u1-t11.json";
import mathematicsG12U1T12 from "@/data/topics/mathematics/mathematics-g12-u1-t12.json";
import mathematicsG12U1T13 from "@/data/topics/mathematics/mathematics-g12-u1-t13.json";
import mathematicsG12U1T14 from "@/data/topics/mathematics/mathematics-g12-u1-t14.json";
import mathematicsG12U1T15 from "@/data/topics/mathematics/mathematics-g12-u1-t15.json";
import mathematicsG12U1T16 from "@/data/topics/mathematics/mathematics-g12-u1-t16.json";
import mathematicsG12U1T17 from "@/data/topics/mathematics/mathematics-g12-u1-t17.json";
import mathematicsG12U1T18 from "@/data/topics/mathematics/mathematics-g12-u1-t18.json";

import mathematicsG12U2T1 from "@/data/topics/mathematics/mathematics-g12-u2-t1.json";
import mathematicsG12U2T2 from "@/data/topics/mathematics/mathematics-g12-u2-t2.json";
import mathematicsG12U2T3 from "@/data/topics/mathematics/mathematics-g12-u2-t3.json";
import mathematicsG12U2T4 from "@/data/topics/mathematics/mathematics-g12-u2-t4.json";
import mathematicsG12U2T5 from "@/data/topics/mathematics/mathematics-g12-u2-t5.json";
import mathematicsG12U2T6 from "@/data/topics/mathematics/mathematics-g12-u2-t6.json";
import mathematicsG12U2T7 from "@/data/topics/mathematics/mathematics-g12-u2-t7.json";
import mathematicsG12U2T8 from "@/data/topics/mathematics/mathematics-g12-u2-t8.json";
import mathematicsG12U2T9 from "@/data/topics/mathematics/mathematics-g12-u2-t9.json";
import mathematicsG12U2T10 from "@/data/topics/mathematics/mathematics-g12-u2-t10.json";
import mathematicsG12U2T11 from "@/data/topics/mathematics/mathematics-g12-u2-t11.json";
import mathematicsG12U2T12 from "@/data/topics/mathematics/mathematics-g12-u2-t12.json";
import mathematicsG12U2T13 from "@/data/topics/mathematics/mathematics-g12-u2-t13.json";
import mathematicsG12U2T14 from "@/data/topics/mathematics/mathematics-g12-u2-t14.json";

import mathematicsG12U3T1 from "@/data/topics/mathematics/mathematics-g12-u3-t1.json";
import mathematicsG12U3T2 from "@/data/topics/mathematics/mathematics-g12-u3-t2.json";
import mathematicsG12U3T3 from "@/data/topics/mathematics/mathematics-g12-u3-t3.json";
import mathematicsG12U3T4 from "@/data/topics/mathematics/mathematics-g12-u3-t4.json";
import mathematicsG12U3T5 from "@/data/topics/mathematics/mathematics-g12-u3-t5.json";
import mathematicsG12U3T6 from "@/data/topics/mathematics/mathematics-g12-u3-t6.json";

import mathematicsG12U4T1 from "@/data/topics/mathematics/mathematics-g12-u4-t1.json";
import mathematicsG12U4T2 from "@/data/topics/mathematics/mathematics-g12-u4-t2.json";
import mathematicsG12U4T3 from "@/data/topics/mathematics/mathematics-g12-u4-t3.json";
import mathematicsG12U4T4 from "@/data/topics/mathematics/mathematics-g12-u4-t4.json";
import mathematicsG12U4T5 from "@/data/topics/mathematics/mathematics-g12-u4-t5.json";
import mathematicsG12U4T6 from "@/data/topics/mathematics/mathematics-g12-u4-t6.json";
import mathematicsG12U4T7 from "@/data/topics/mathematics/mathematics-g12-u4-t7.json";
import mathematicsG12U4T8 from "@/data/topics/mathematics/mathematics-g12-u4-t8.json";
import mathematicsG12U4T9 from "@/data/topics/mathematics/mathematics-g12-u4-t9.json";
import mathematicsG12U4T10 from "@/data/topics/mathematics/mathematics-g12-u4-t10.json";  
import mathematicsG12U4T11 from "@/data/topics/mathematics/mathematics-g12-u4-t11.json";  

import mathematicsG12U5T1 from "@/data/topics/mathematics/mathematics-g12-u5-t1.json";
import mathematicsG12U5T2 from "@/data/topics/mathematics/mathematics-g12-u5-t2.json";
import mathematicsG12U5T3 from "@/data/topics/mathematics/mathematics-g12-u5-t3.json";
import mathematicsG12U5T4 from "@/data/topics/mathematics/mathematics-g12-u5-t4.json";
import mathematicsG12U5T5 from "@/data/topics/mathematics/mathematics-g12-u5-t5.json";
import mathematicsG12U5T6 from "@/data/topics/mathematics/mathematics-g12-u5-t6.json";
import mathematicsG12U5T7 from "@/data/topics/mathematics/mathematics-g12-u5-t7.json";
import mathematicsG12U5T8 from "@/data/topics/mathematics/mathematics-g12-u5-t8.json";
import mathematicsG12U5T9 from "@/data/topics/mathematics/mathematics-g12-u5-t9.json";
import mathematicsG12U5T10 from "@/data/topics/mathematics/mathematics-g12-u5-t10.json";
import mathematicsG12U5T11 from "@/data/topics/mathematics/mathematics-g12-u5-t11.json";
import mathematicsG12U5T12 from "@/data/topics/mathematics/mathematics-g12-u5-t12.json";
import mathematicsG12U5T13 from "@/data/topics/mathematics/mathematics-g12-u5-t13.json";
// ============================================
// BIOLOGY TOPICS
// ============================================

import biologyG12U1T1 from "@/data/topics/biology/biology-g12-u1-t1.json";
import biologyG12U1T2 from "@/data/topics/biology/biology-g12-u1-t2.json";
import biologyG12U1T3 from "@/data/topics/biology/biology-g12-u1-t3.json";
import biologyG12U1T4 from "@/data/topics/biology/biology-g12-u1-t4.json";
import biologyG12U1T5 from "@/data/topics/biology/biology-g12-u1-t5.json";
import biologyG12U1T6 from "@/data/topics/biology/biology-g12-u1-t6.json";
import biologyG12U1T7 from "@/data/topics/biology/biology-g12-u1-t7.json";
import biologyG12U1T8 from "@/data/topics/biology/biology-g12-u1-t8.json";
import biologyG12U1T9 from "@/data/topics/biology/biology-g12-u1-t9.json";
import biologyG12U1T10 from "@/data/topics/biology/biology-g12-u1-t10.json";
import biologyG12U1T11 from "@/data/topics/biology/biology-g12-u1-t11.json";
import biologyG12U1T12 from "@/data/topics/biology/biology-g12-u1-t12.json";
import biologyG12U1T13 from "@/data/topics/biology/biology-g12-u1-t13.json";
import biologyG12U1T14 from "@/data/topics/biology/biology-g12-u1-t14.json";
import biologyG12U1T15 from "@/data/topics/biology/biology-g12-u1-t15.json";
import biologyG12U1T16 from "@/data/topics/biology/biology-g12-u1-t16.json";
import biologyG12U1T17 from "@/data/topics/biology/biology-g12-u1-t17.json";
import biologyG12U1T18 from "@/data/topics/biology/biology-g12-u1-t18.json";
import biologyG12U1T19 from "@/data/topics/biology/biology-g12-u1-t19.json";
import biologyG12U1T20 from "@/data/topics/biology/biology-g12-u1-t20.json";
import biologyG12U1T21 from "@/data/topics/biology/biology-g12-u1-t21.json";
import biologyG12U1T22 from "@/data/topics/biology/biology-g12-u1-t22.json";
import biologyG12U1T23 from "@/data/topics/biology/biology-g12-u1-t23.json";
import biologyG12U1T24 from "@/data/topics/biology/biology-g12-u1-t24.json";
import biologyG12U1T25 from "@/data/topics/biology/biology-g12-u1-t25.json";
import biologyG12U1T26 from "@/data/topics/biology/biology-g12-u1-t26.json";

import biologyG12U2T1 from "@/data/topics/biology/biology-g12-u2-t1.json";
import biologyG12U2T2 from "@/data/topics/biology/biology-g12-u2-t2.json";
import biologyG12U2T3 from "@/data/topics/biology/biology-g12-u2-t3.json";
import biologyG12U2T4 from "@/data/topics/biology/biology-g12-u2-t4.json";
import biologyG12U2T5 from "@/data/topics/biology/biology-g12-u2-t5.json";
import biologyG12U2T6 from "@/data/topics/biology/biology-g12-u2-t6.json";
import biologyG12U2T7 from "@/data/topics/biology/biology-g12-u2-t7.json";
import biologyG12U2T8 from "@/data/topics/biology/biology-g12-u2-t8.json";
import biologyG12U2T9 from "@/data/topics/biology/biology-g12-u2-t9.json";

import biologyG12U3T1 from "@/data/topics/biology/biology-g12-u3-t1.json";
import biologyG12U3T2 from "@/data/topics/biology/biology-g12-u3-t2.json";
import biologyG12U3T3 from "@/data/topics/biology/biology-g12-u3-t3.json";
import biologyG12U3T4 from "@/data/topics/biology/biology-g12-u3-t4.json";
import biologyG12U3T5 from "@/data/topics/biology/biology-g12-u3-t5.json";
import biologyG12U3T6 from "@/data/topics/biology/biology-g12-u3-t6.json";
import biologyG12U3T7 from "@/data/topics/biology/biology-g12-u3-t7.json";
import biologyG12U3T8 from "@/data/topics/biology/biology-g12-u3-t8.json";
import biologyG12U3T9 from "@/data/topics/biology/biology-g12-u3-t9.json";
import biologyG12U3T10 from "@/data/topics/biology/biology-g12-u3-t10.json";
import biologyG12U3T11 from "@/data/topics/biology/biology-g12-u3-t11.json";
import biologyG12U3T12 from "@/data/topics/biology/biology-g12-u3-t12.json";
import biologyG12U3T13 from "@/data/topics/biology/biology-g12-u3-t13.json";
import biologyG12U3T14 from "@/data/topics/biology/biology-g12-u3-t14.json";
import biologyG12U3T15 from "@/data/topics/biology/biology-g12-u3-t15.json";
import biologyG12U3T16 from "@/data/topics/biology/biology-g12-u3-t16.json";
import biologyG12U3T17 from "@/data/topics/biology/biology-g12-u3-t17.json";
import biologyG12U3T18 from "@/data/topics/biology/biology-g12-u3-t18.json";
import biologyG12U3T19 from "@/data/topics/biology/biology-g12-u3-t19.json";
import biologyG12U3T20 from "@/data/topics/biology/biology-g12-u3-t20.json";
import biologyG12U3T21 from "@/data/topics/biology/biology-g12-u3-t21.json";
import biologyG12U3T22 from "@/data/topics/biology/biology-g12-u3-t22.json";
import biologyG12U3T23 from "@/data/topics/biology/biology-g12-u3-t23.json";
import biologyG12U3T24 from "@/data/topics/biology/biology-g12-u3-t24.json";
import biologyG12U3T25 from "@/data/topics/biology/biology-g12-u3-t25.json";

import biologyG12U4T1 from "@/data/topics/biology/biology-g12-u4-t1.json";
import biologyG12U4T2 from "@/data/topics/biology/biology-g12-u4-t2.json";
import biologyG12U4T3 from "@/data/topics/biology/biology-g12-u4-t3.json";
import biologyG12U4T4 from "@/data/topics/biology/biology-g12-u4-t4.json";
import biologyG12U4T5 from "@/data/topics/biology/biology-g12-u4-t5.json";
import biologyG12U4T6 from "@/data/topics/biology/biology-g12-u4-t6.json";
import biologyG12U4T7 from "@/data/topics/biology/biology-g12-u4-t7.json";
import biologyG12U4T8 from "@/data/topics/biology/biology-g12-u4-t8.json";
import biologyG12U4T9 from "@/data/topics/biology/biology-g12-u4-t9.json";
import biologyG12U4T10 from "@/data/topics/biology/biology-g12-u4-t10.json";
import biologyG12U4T11 from "@/data/topics/biology/biology-g12-u4-t11.json";
import biologyG12U4T12 from "@/data/topics/biology/biology-g12-u4-t12.json";
import biologyG12U4T13 from "@/data/topics/biology/biology-g12-u4-t13.json";
import biologyG12U4T14 from "@/data/topics/biology/biology-g12-u4-t14.json";
import biologyG12U4T15 from "@/data/topics/biology/biology-g12-u4-t15.json";
import biologyG12U4T16 from "@/data/topics/biology/biology-g12-u4-t16.json";

import biologyG12U5T1 from "@/data/topics/biology/biology-g12-u5-t1.json";
import biologyG12U5T2 from "@/data/topics/biology/biology-g12-u5-t2.json";
import biologyG12U5T3 from "@/data/topics/biology/biology-g12-u5-t3.json";
import biologyG12U5T4 from "@/data/topics/biology/biology-g12-u5-t4.json";
import biologyG12U5T5 from "@/data/topics/biology/biology-g12-u5-t5.json";
import biologyG12U5T6 from "@/data/topics/biology/biology-g12-u5-t6.json";
import biologyG12U5T7 from "@/data/topics/biology/biology-g12-u5-t7.json";
import biologyG12U5T8 from "@/data/topics/biology/biology-g12-u5-t8.json";
import biologyG12U5T9 from "@/data/topics/biology/biology-g12-u5-t9.json";
import biologyG12U5T10 from "@/data/topics/biology/biology-g12-u5-t10.json";
import biologyG12U5T11 from "@/data/topics/biology/biology-g12-u5-t11.json";
import biologyG12U5T12 from "@/data/topics/biology/biology-g12-u5-t12.json";
import biologyG12U5T13 from "@/data/topics/biology/biology-g12-u5-t13.json";
import biologyG12U5T14 from "@/data/topics/biology/biology-g12-u5-t14.json";
import biologyG12U5T15 from "@/data/topics/biology/biology-g12-u5-t15.json";
import biologyG12U5T16 from "@/data/topics/biology/biology-g12-u5-t16.json";
import biologyG12U5T17 from "@/data/topics/biology/biology-g12-u5-t17.json";
import biologyG12U5T18 from "@/data/topics/biology/biology-g12-u5-t18.json";
import biologyG12U5T19 from "@/data/topics/biology/biology-g12-u5-t19.json";

import biologyG12U6T1 from "@/data/topics/biology/biology-g12-u6-t1.json";
import biologyG12U6T2 from "@/data/topics/biology/biology-g12-u6-t2.json";
import biologyG12U6T3 from "@/data/topics/biology/biology-g12-u6-t3.json";
import biologyG12U6T4 from "@/data/topics/biology/biology-g12-u6-t4.json";
import biologyG12U6T5 from "@/data/topics/biology/biology-g12-u6-t5.json";
import biologyG12U6T6 from "@/data/topics/biology/biology-g12-u6-t6.json";
import biologyG12U6T7 from "@/data/topics/biology/biology-g12-u6-t7.json";
import biologyG12U6T8 from "@/data/topics/biology/biology-g12-u6-t8.json";
import biologyG12U6T9 from "@/data/topics/biology/biology-g12-u6-t9.json";
import biologyG12U6T10 from "@/data/topics/biology/biology-g12-u6-t10.json";

// ============================================
// CHEMISTRY TOPICS
// ============================================

import chemistryG12U1T1 from "@/data/topics/chemistry/chemistry-g12-u1-t1.json";
import chemistryG12U1T2 from "@/data/topics/chemistry/chemistry-g12-u1-t2.json";
import chemistryG12U1T3 from "@/data/topics/chemistry/chemistry-g12-u1-t3.json";
import chemistryG12U1T4 from "@/data/topics/chemistry/chemistry-g12-u1-t4.json";
import chemistryG12U1T5 from "@/data/topics/chemistry/chemistry-g12-u1-t5.json";
import chemistryG12U1T6 from "@/data/topics/chemistry/chemistry-g12-u1-t6.json";
import chemistryG12U1T7 from "@/data/topics/chemistry/chemistry-g12-u1-t7.json";
import chemistryG12U1T8 from "@/data/topics/chemistry/chemistry-g12-u1-t8.json";
import chemistryG12U1T9 from "@/data/topics/chemistry/chemistry-g12-u1-t9.json";
import chemistryG12U1T10 from "@/data/topics/chemistry/chemistry-g12-u1-t10.json";
import chemistryG12U1T11 from "@/data/topics/chemistry/chemistry-g12-u1-t11.json";
import chemistryG12U1T12 from "@/data/topics/chemistry/chemistry-g12-u1-t12.json";
import chemistryG12U1T13 from "@/data/topics/chemistry/chemistry-g12-u1-t13.json";
import chemistryG12U1T14 from "@/data/topics/chemistry/chemistry-g12-u1-t14.json";
import chemistryG12U1T15 from "@/data/topics/chemistry/chemistry-g12-u1-t15.json";

import chemistryG12U2T1 from "@/data/topics/chemistry/chemistry-g12-u2-t1.json";
import chemistryG12U2T2 from "@/data/topics/chemistry/chemistry-g12-u2-t2.json";
import chemistryG12U2T3 from "@/data/topics/chemistry/chemistry-g12-u2-t3.json";
import chemistryG12U2T4 from "@/data/topics/chemistry/chemistry-g12-u2-t4.json";
import chemistryG12U2T5 from "@/data/topics/chemistry/chemistry-g12-u2-t5.json";

import chemistryG12U3T1 from "@/data/topics/chemistry/chemistry-g12-u3-t1.json";
import chemistryG12U3T2 from "@/data/topics/chemistry/chemistry-g12-u3-t2.json";
import chemistryG12U3T3 from "@/data/topics/chemistry/chemistry-g12-u3-t3.json";
import chemistryG12U3T4 from "@/data/topics/chemistry/chemistry-g12-u3-t4.json";
import chemistryG12U3T5 from "@/data/topics/chemistry/chemistry-g12-u3-t5.json";
import chemistryG12U3T6 from "@/data/topics/chemistry/chemistry-g12-u3-t6.json";
import chemistryG12U3T7 from "@/data/topics/chemistry/chemistry-g12-u3-t7.json";
import chemistryG12U3T8 from "@/data/topics/chemistry/chemistry-g12-u3-t8.json";
import chemistryG12U3T9 from "@/data/topics/chemistry/chemistry-g12-u3-t9.json";
import chemistryG12U3T10 from "@/data/topics/chemistry/chemistry-g12-u3-t10.json";
import chemistryG12U3T11 from "@/data/topics/chemistry/chemistry-g12-u3-t11.json";
import chemistryG12U3T12 from "@/data/topics/chemistry/chemistry-g12-u3-t12.json";
import chemistryG12U3T13 from "@/data/topics/chemistry/chemistry-g12-u3-t13.json";
import chemistryG12U3T14 from "@/data/topics/chemistry/chemistry-g12-u3-t14.json";
import chemistryG12U3T15 from "@/data/topics/chemistry/chemistry-g12-u3-t15.json";
import chemistryG12U3T16 from "@/data/topics/chemistry/chemistry-g12-u3-t16.json";
import chemistryG12U3T17 from "@/data/topics/chemistry/chemistry-g12-u3-t17.json";
import chemistryG12U3T18 from "@/data/topics/chemistry/chemistry-g12-u3-t18.json";

// ============================================
// EXAMS
// ============================================
import SequencesAndSeries  from "@/data/exams/mathematics-g12-unit1-exam.json";
import biologyExam from "@/data/exams/biology-sample-exam.json";
import chemistryExam from "@/data/exams/chemistry-sample-exam.json";
import englishExam from "@/data/exams/english-sample-exam.json";
import mathematicsExam from "@/data/exams/mathematics-sample-exam.json";
import mathematicsEsslce2017Exam from "@/data/exams/mathematics-esslce-2017-exam.json";
import mathematicsG12Unit2Exam from "@/data/exams/mathematics-g12-unit2-exam.json";
import mathematicsG12Unit3Exam from "@/data/exams/mathematics-g12-u3-exam.json";
import mathematicsG12Unit4Exam from "@/data/exams/mathematics-g12-unit4-exam.json";
import mathematicsG12Unit5Exam from "@/data/exams/mathematics-g12-unit5-exam.json";
import physicsExam from "@/data/exams/physics-sample-exam.json";

// ============================================
// VALIDATION & TYPES
// ============================================

import {
  catalogSchema,
  examSchema,
  topicSchema,
} from "@/lib/validation/schemas";

import type { Exam } from "@/types/exam";
import type {
  Grade,
  GradeNumber,
  Subject,
  Unit,
} from "@/types/subject";
import type { Topic } from "@/types/topic";

// ============================================
// TOPIC SOURCES
// Register every topic JSON here.
// ============================================

const topicSources: unknown[] = [
  // Mathematics Grade 9


  // Mathematics Grade 10



  // Mathematics Grade 11 - Unit 7
  mathematicsG11U7T1,
  mathematicsG11U7T2,
  mathematicsG11U7T3,
  mathematicsG11U7T4,
  mathematicsG11U7T5,
  mathematicsG11U7T6,
  mathematicsG11U7T7,
  mathematicsG11U7T8,
  mathematicsG11U7T9,
  mathematicsG11U7T10,

  // Mathematics Grade 12 - Unit 1
  mathematicsG12U1T1,
  mathematicsG12U1T2,
  mathematicsG12U1T3,
  mathematicsG12U1T4,
  mathematicsG12U1T5,
  mathematicsG12U1T6,
  mathematicsG12U1T7,
  mathematicsG12U1T8,
  mathematicsG12U1T9,
  mathematicsG12U1T10,
  mathematicsG12U1T11,
  mathematicsG12U1T12,
  mathematicsG12U1T13,
  mathematicsG12U1T14,
  mathematicsG12U1T15,
  mathematicsG12U1T16,
  mathematicsG12U1T17,
  mathematicsG12U1T18,

  // Mathematics Grade 12 - Unit 2
  mathematicsG12U2T1,
  mathematicsG12U2T2,
  mathematicsG12U2T3,
  mathematicsG12U2T4,
  mathematicsG12U2T5,
  mathematicsG12U2T6,
  mathematicsG12U2T7,
  mathematicsG12U2T8,
  mathematicsG12U2T9,
  mathematicsG12U2T10,
  mathematicsG12U2T11,
  mathematicsG12U2T12,
  mathematicsG12U2T13,
  mathematicsG12U2T14,

  // Mathematics Grade 12 - Unit 3
  mathematicsG12U3T1,
  mathematicsG12U3T2,
  mathematicsG12U3T3,
  mathematicsG12U3T4,
  mathematicsG12U3T5,
  mathematicsG12U3T6,

  // Mathematics Grade 12 - Unit 4
  mathematicsG12U4T1,
  mathematicsG12U4T2,
  mathematicsG12U4T3,
  mathematicsG12U4T4,
  mathematicsG12U4T5,
  mathematicsG12U4T6,
  mathematicsG12U4T7,
  mathematicsG12U4T8,
  mathematicsG12U4T9,
  mathematicsG12U4T10,
  mathematicsG12U4T11,
  

// Mathematics Grade 12 - Unit 5
  mathematicsG12U5T1,
  mathematicsG12U5T2,
  mathematicsG12U5T3,
  mathematicsG12U5T4,
  mathematicsG12U5T5,
  mathematicsG12U5T6,
  mathematicsG12U5T7,
  mathematicsG12U5T8,
  mathematicsG12U5T9,
  mathematicsG12U5T10,
  mathematicsG12U5T11,
  mathematicsG12U5T12,
  mathematicsG12U5T13,



  // Chemistry
  chemistryG12U1T1,
  chemistryG12U1T2,
  chemistryG12U1T3,
  chemistryG12U1T4,
  chemistryG12U1T5,
  chemistryG12U1T6,
  chemistryG12U1T7,
  chemistryG12U1T8,
  chemistryG12U1T9,
  chemistryG12U1T10,
  chemistryG12U1T11,
  chemistryG12U1T12,
  chemistryG12U1T13,
  chemistryG12U1T14,
  chemistryG12U1T15,

  // Chemistry Grade 12 - Unit 2
  chemistryG12U2T1,
  chemistryG12U2T2,
  chemistryG12U2T3,
  chemistryG12U2T4,
  chemistryG12U2T5,


  // Chemistry Grade 12 - Unit 3
  chemistryG12U3T1,
  chemistryG12U3T2,
  chemistryG12U3T3,
  chemistryG12U3T4,
  chemistryG12U3T5,
  chemistryG12U3T6,
  chemistryG12U3T7,
  chemistryG12U3T8,
  chemistryG12U3T9,
  chemistryG12U3T10,
  chemistryG12U3T11,
  chemistryG12U3T12,
  chemistryG12U3T13,
  chemistryG12U3T14,
  chemistryG12U3T15,
  chemistryG12U3T16,
  chemistryG12U3T17,
  chemistryG12U3T18,

  // Biology
  biologyG12U1T1,
  biologyG12U1T2,
  biologyG12U1T3,
  biologyG12U1T4,
  biologyG12U1T5,
  biologyG12U1T6,
  biologyG12U1T7,
  biologyG12U1T8,
  biologyG12U1T9,
  biologyG12U1T10,
  biologyG12U1T11,
  biologyG12U1T12,
  biologyG12U1T13,
  biologyG12U1T14,
  biologyG12U1T15,
  biologyG12U1T16,
  biologyG12U1T17,
  biologyG12U1T18,
  biologyG12U1T19,
  biologyG12U1T20,
  biologyG12U1T21,
  biologyG12U1T22,
  biologyG12U1T23,
  biologyG12U1T24,
  biologyG12U1T25,
  biologyG12U1T26,

  // Biology Grade 12 - Unit 2
  biologyG12U2T1,
  biologyG12U2T2,
  biologyG12U2T3,
  biologyG12U2T4,
  biologyG12U2T5,
  biologyG12U2T6,
  biologyG12U2T7,
  biologyG12U2T8,
  biologyG12U2T9,

  // Biology Grade 12 - Unit 3
  biologyG12U3T1,
  biologyG12U3T2,
  biologyG12U3T3,
  biologyG12U3T4,
  biologyG12U3T5,
  biologyG12U3T6,
  biologyG12U3T7,
  biologyG12U3T8,
  biologyG12U3T9,
  biologyG12U3T10,
  biologyG12U3T11,
  biologyG12U3T12,
  biologyG12U3T13,
  biologyG12U3T14,
  biologyG12U3T15,
  biologyG12U3T16,
  biologyG12U3T17,
  biologyG12U3T18,
  biologyG12U3T19,
  biologyG12U3T20,
  biologyG12U3T21,
  biologyG12U3T22,
  biologyG12U3T23,
  biologyG12U3T24,
  biologyG12U3T25,

  // Biology Grade 12 - Unit 4
  biologyG12U4T1,
  biologyG12U4T2,
  biologyG12U4T3,
  biologyG12U4T4,
  biologyG12U4T5,
  biologyG12U4T6,
  biologyG12U4T7,
  biologyG12U4T8,
  biologyG12U4T9,
  biologyG12U4T10,
  biologyG12U4T11,
  biologyG12U4T12,
  biologyG12U4T13,
  biologyG12U4T14,
  biologyG12U4T15,
  biologyG12U4T16,

  // Biology Grade 12 - Unit 5
  biologyG12U5T1,
  biologyG12U5T2,
  biologyG12U5T3,
  biologyG12U5T4,
  biologyG12U5T5,
  biologyG12U5T6,
  biologyG12U5T7,
  biologyG12U5T8,
  biologyG12U5T9,
  biologyG12U5T10,
  biologyG12U5T11,
  biologyG12U5T12,
  biologyG12U5T13,
  biologyG12U5T14,
  biologyG12U5T15,
  biologyG12U5T16,
  biologyG12U5T17,
  biologyG12U5T18,
  biologyG12U5T19,

  // Biology Grade 12 - Unit 6
  biologyG12U6T1,
  biologyG12U6T2,
  biologyG12U6T3,
  biologyG12U6T4,
  biologyG12U6T5,
  biologyG12U6T6,
  biologyG12U6T7,
  biologyG12U6T8,
  biologyG12U6T9,
  biologyG12U6T10,

  // Chemistry Grade 12 - Unit 1
  chemistryG12U1T1,
  chemistryG12U1T2,
  chemistryG12U1T3,
  chemistryG12U1T4,
  chemistryG12U1T5,
  chemistryG12U1T6,
  chemistryG12U1T7,
  chemistryG12U1T8,
  chemistryG12U1T9,
  chemistryG12U1T10,
  chemistryG12U1T11,
  chemistryG12U1T12,
  chemistryG12U1T13,
  chemistryG12U1T14,
  chemistryG12U1T15,

  // Chemistry Grade 12 - Unit 2
  chemistryG12U2T1,
  chemistryG12U2T2,
  chemistryG12U2T3,
  chemistryG12U2T4,
  chemistryG12U2T5,
  chemistryG12U3T1,
  chemistryG12U3T2,
  chemistryG12U3T3,
  chemistryG12U3T4,
  chemistryG12U3T5,
  chemistryG12U3T6,
  chemistryG12U3T7,
  chemistryG12U3T8,
  chemistryG12U3T9,
  chemistryG12U3T10,
  chemistryG12U3T11,
  chemistryG12U3T12,
  chemistryG12U3T13,
  chemistryG12U3T14,
  chemistryG12U3T15,
  chemistryG12U3T16,
  chemistryG12U3T17,
  chemistryG12U3T18,
];

// ============================================
// EXAM SOURCES
// ============================================

const examSources: unknown[] = [
  mathematicsExam,
  mathematicsEsslce2017Exam,
  mathematicsG12Unit2Exam,
  mathematicsG12Unit3Exam,
  mathematicsG12Unit4Exam,
  mathematicsG12Unit5Exam,
  biologyExam,
  chemistryExam,
  physicsExam,
  englishExam,
  SequencesAndSeries
];

// ============================================
// EXPORTED TYPES
// ============================================

export type ContentIssue = {
  source: string;
  message: string;
};

export type SubjectSummary = {
  subject: Subject;
  gradeCount: number;
  unitCount: number;
  topicCount: number;
  examCount: number;
};

export type SearchEntry = {
  kind: "topic" | "exam";
  title: string;
  description: string;
  href: string;
  subjectName: string;
};

// ============================================
// SOURCE PARSING
// ============================================

function parseSources<S extends ZodType>(
  schema: S,
  sources: unknown[],
  label: string,
) {
  const records: z.output<S>[] = [];
  const issues: ContentIssue[] = [];

  for (const source of sources) {
    const result = schema.safeParse(source);

    if (result.success) {
      records.push(result.data as z.output<S>);
    } else {
      const sourceId = String(
        (source as { id?: unknown }).id ?? "unknown",
      );

      issues.push({
        source: `${label} ${sourceId}`,
        message:
          result.error.issues[0]?.message ?? "Invalid content",
      });
    }
  }

  return { records, issues };
}

// ============================================
// PARSE AND VALIDATE CATALOG
// ============================================

const catalog = catalogSchema.parse(catalogData);

const parsedTopics = parseSources(
  topicSchema,
  topicSources,
  "topic",
);

const parsedExams = parseSources(
  examSchema,
  examSources,
  "exam",
);

// ============================================
// CONTENT MAPS
// ============================================

const topicsById = new Map<string, Topic>(
  parsedTopics.records.map((topic) => [
    topic.id,
    topic,
  ]),
);

const examsById = new Map<string, Exam>(
  parsedExams.records.map((exam) => [
    exam.id,
    exam,
  ]),
);

const unitsById = new Map<string, Unit>(
  catalog.units.map((unit) => [
    unit.id,
    unit,
  ]),
);

const gradesById = new Map<string, Grade>(
  catalog.grades.map((grade) => [
    grade.id,
    grade,
  ]),
);

// ============================================
// CONTENT INTEGRITY VALIDATION
// ============================================

function collectContentIssues(): ContentIssue[] {
  const issues: ContentIssue[] = [
    ...parsedTopics.issues,
    ...parsedExams.issues,
  ];

  // Check grade -> unit relationships
  for (const grade of catalog.grades) {
    for (const unitId of grade.unitIds) {
      if (!unitsById.has(unitId)) {
        issues.push({
          source: `grade ${grade.id}`,
          message: `References missing unit ${unitId}`,
        });
      }
    }
  }

  // Check unit -> grade and unit -> topic relationships
  for (const unit of catalog.units) {
    if (!gradesById.has(unit.gradeId)) {
      issues.push({
        source: `unit ${unit.id}`,
        message: `References missing grade ${unit.gradeId}`,
      });
    }

    for (const topicId of unit.topicIds) {
      const topic = topicsById.get(topicId);

      if (!topic) {
        issues.push({
          source: `unit ${unit.id}`,
          message: `References missing topic ${topicId}`,
        });
      } else if (topic.unitId !== unit.id) {
        issues.push({
          source: `topic ${topicId}`,
          message: `Belongs to ${topic.unitId}, not ${unit.id}`,
        });
      }
    }
  }

  // Check duplicate question IDs across topics and exams
  const questionOwners = new Map<string, string>();

  const contentRecords = [
    ...parsedTopics.records.map((topic) => ({
      owner: topic.id,
      questions: topic.questions,
    })),

    ...parsedExams.records.map((exam) => ({
      owner: exam.id,
      questions: exam.questions,
    })),
  ];

  for (const { owner, questions } of contentRecords) {
    for (const question of questions) {
      const previousOwner = questionOwners.get(question.id);

      if (previousOwner) {
        issues.push({
          source: owner,
          message: `Question ID ${question.id} is also used by ${previousOwner}`,
        });
      }

      questionOwners.set(question.id, owner);
    }
  }

  return issues;
}

const contentIssues = collectContentIssues();

// ============================================
// INTERNAL HELPERS
// ============================================

function visibleTopicIds(unit: Unit): string[] {
  return unit.topicIds.filter((topicId) =>
    topicsById.has(topicId),
  );
}

// ============================================
// PUBLIC CONTENT FUNCTIONS
// ============================================

export function getContentIssues(): ContentIssue[] {
  return contentIssues;
}

export function getSubjects(): Subject[] {
  return catalog.subjects;
}

export function getSubject(
  subjectId: string,
): Subject | undefined {
  return catalog.subjects.find(
    (subject) => subject.id === subjectId,
  );
}

export function getGradesForSubject(
  subjectId: string,
): Grade[] {
  return catalog.grades
    .filter((grade) => grade.subjectId === subjectId)
    .sort(
      (a, b) => a.gradeNumber - b.gradeNumber,
    );
}

export function getGrade(
  subjectId: string,
  gradeNumber: number,
): Grade | undefined {
  return catalog.grades.find(
    (grade) =>
      grade.subjectId === subjectId &&
      grade.gradeNumber === gradeNumber,
  );
}

export function getGradeById(
  gradeId: string,
): Grade | undefined {
  return gradesById.get(gradeId);
}

export function getUnitsForGrade(
  gradeId: string,
): Unit[] {
  return catalog.units
    .filter((unit) => unit.gradeId === gradeId)
    .sort((a, b) => a.order - b.order);
}

export function getUnit(
  unitId: string,
): Unit | undefined {
  return unitsById.get(unitId);
}

export function getTopicsForUnit(
  unitId: string,
): Topic[] {
  const unit = unitsById.get(unitId);

  if (!unit) return [];

  return visibleTopicIds(unit)
    .map((topicId) => topicsById.get(topicId))
    .filter(
      (topic): topic is Topic => topic !== undefined,
    );
}

export function getTopic(
  topicId: string,
): Topic | undefined {
  return topicsById.get(topicId);
}

export function getExam(
  examId: string,
): Exam | undefined {
  return examsById.get(examId);
}

export function getExamsForSubject(
  subjectId: string,
): Exam[] {
  return parsedExams.records.filter(
    (exam) => exam.subjectId === subjectId,
  );
}

export function getExamsForUnit(
  unitId: string,
): Exam[] {
  return parsedExams.records.filter(
    (exam) => exam.unitId === unitId,
  );
}

export function getAllExams(): Exam[] {
  return parsedExams.records;
}

export function getTotalTopicCount(): number {
  return parsedTopics.records.length;
}

export function getTopicCountsBySubject(): Record<
  string,
  number
> {
  const counts: Record<string, number> = {};

  for (const unit of catalog.units) {
    const grade = gradesById.get(unit.gradeId);

    if (!grade) continue;

    counts[grade.subjectId] =
      (counts[grade.subjectId] ?? 0) +
      visibleTopicIds(unit).length;
  }

  return counts;
}

// ============================================
// SUBJECT SUMMARIES
// ============================================

export function getSubjectSummaries(): SubjectSummary[] {
  return catalog.subjects.map((subject) => {
    const grades = getGradesForSubject(subject.id);

    const gradeIds = new Set(
      grades.map((grade) => grade.id),
    );

    const units = catalog.units.filter((unit) =>
      gradeIds.has(unit.gradeId),
    );

    const topicCount = units.reduce(
      (total, unit) =>
        total + visibleTopicIds(unit).length,
      0,
    );

    return {
      subject,
      gradeCount: grades.length,
      unitCount: units.length,
      topicCount,
      examCount: getExamsForSubject(subject.id).length,
    };
  });
}

// ============================================
// SEARCH
// ============================================

export function getSearchEntries(): SearchEntry[] {
  const subjectName = (subjectId: string) =>
    getSubject(subjectId)?.name ?? subjectId;

  const topicEntries: SearchEntry[] =
    parsedTopics.records.flatMap((topic) => {
      const unit = unitsById.get(topic.unitId);

      const grade = unit
        ? gradesById.get(unit.gradeId)
        : undefined;

      if (!unit || !grade) return [];

      return [
        {
          kind: "topic" as const,
          title: topic.title,
          description: `${grade.title} · ${unit.title}`,
          href: `/study/${grade.subjectId}/topic/${topic.id}`,
          subjectName: subjectName(grade.subjectId),
        },
      ];
    });

  const examEntries: SearchEntry[] =
    parsedExams.records.map((exam) => ({
      kind: "exam" as const,
      title: exam.title,
      description: exam.description,
      href: `/exam-practice/${exam.subjectId}/${exam.id}`,
      subjectName: subjectName(exam.subjectId),
    }));

  return [
    ...topicEntries,
    ...examEntries,
  ];
}

// ============================================
// GRADE VALIDATION
// ============================================

export function isGradeNumber(
  value: number,
): value is GradeNumber {
  return (
    value === 9 ||
    value === 10 ||
    value === 11 ||
    value === 12
  );
}

// ============================================
// GRADABLE CONTENT
// ============================================

export function getGradableContent(
  contentId: string,
):
  | {
      kind: "topic";
      title: string;
      subjectId: string;
      questions: Topic["questions"];
    }
  | {
      kind: "exam";
      title: string;
      subjectId: string;
      questions: Exam["questions"];
    }
  | undefined {
  const topic = topicsById.get(contentId);

  if (topic) {
    const unit = unitsById.get(topic.unitId);

    const grade = unit
      ? gradesById.get(unit.gradeId)
      : undefined;

    return {
      kind: "topic",
      title: topic.title,
      subjectId: grade?.subjectId ?? "",
      questions: topic.questions,
    };
  }

  const exam = examsById.get(contentId);

  if (exam) {
    return {
      kind: "exam",
      title: exam.title,
      subjectId: exam.subjectId,
      questions: exam.questions,
    };
  }

  return undefined;
}
