export type Department={id:string;name:string;description:string;active:boolean;demoDefaultId?:string};
export const departmentDefaults:Department[];
export function reconcileDepartments(rows:Department[]):Department[];
export function activeDepartmentNames(rows:Department[]):string[];
