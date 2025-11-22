
export const LoginFormControls =[
    {
        label: 'Email',
        name: 'email',
        type: 'email',
        placeholder: 'Enter your email',
        required: true
    },
    {
        label: 'Password',
        name: 'password',
        type: 'password',
        placeholder: 'Enter your password',
        required: true
    }
]
export const resetPasswordFormControl = [
  {
    label: 'Email',
    name: 'email',
    type: 'email',
    placeholder: 'Enter your email',
    required: true
},
]
export const StudentUpdateDetails = [
  {
    label: 'User Name',
    name: 'name',
    type: 'text',
    componentType: "input",
    placeholder: 'Enter your first name',
   required: true
},

{
    label: 'phone number',
    name: 'phone',
    componentType: "input",
    type: 'number',
    placeholder: 'Enter your phone number',
    required: true
},

]
export const registerFormControls =[
    {
        label: 'User Name',
        name: 'name',
        type: 'text',
        placeholder: 'Enter your first name',
       required: true
    },
    {
      label: "Registration Number",
      name:"RegNo",
      type: "text",
      placeholder:"Enter Registration No.",
      required:true

    },
    {
        label: 'Email',
        name: 'email',
        type: 'email',
        placeholder: 'Enter your email',
        required: true
    },
    {
        label: 'Password',
        name: 'password',
        type: 'password',
        placeholder: 'Enter your password',
       required: true
    },
    {
        label: 'Confirm Password',
        name: 'confirmPassword',
        type: 'password',
        placeholder: 'Confirm your password',
       required: true
    }
];

export const departmentFormControls = [
  {
    label: 'Department Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter department name',
    required: true
  },
  {
    label: 'Faculty',
    name: 'faculty',
    type: 'text',
    placeholder: 'Enter faculty name',

    required: true
  },
  // {
  //   label: 'Bills',
  //   name: 'bills',
  //   type: 'array', // special handling in frontend
  
  //   fields: [
  //     {
  //       label: 'Item',
  //       name: 'item',
  //       type: 'text',
  //       placeholder: 'Enter bill item'
  //     },
  //     {
  //       label: 'Amount',
  //       name: 'amount',
  //       type: 'number',
  //       placeholder: 'Enter amount'
  //     }
  //   ]
  // }
];


// Form controls for enrolling student (with department select)
export const studentEnrolFormControls = (departments = []) => [
  {
    label: "School Email",
    name: "schoolEmail",
    type: "email",
    placeholder: "Enter school email",
    required: true,
    disabled: true, 
  },

  // departmentSelectControl(departments),
  {
    label: "Course",
    name: "course",
    type: "text",
    placeholder: "Enter course name",
  },
  {
    label: "Year of Study",
    name: "yearOfStudy",
    type: "number",
    placeholder: "Enter year",
  },
];

  
  export const clearanceHeaderItems = [
    {
      id: "home",
      label: "Home",
      path: "/clearance/home",
    },
 
    {
      id: "about",
      label: "About",
      path: "/clearance/about",
    },
    {
      id: "contact",
      label: "Contact",
      path: "/clearance/contact",
    },
  ];

export const studentUpdateFormControl = [
  {
    label: "Graduation Status",
    name: "graduationStatus",
    componentType: "select",
    options: [
      { id: "pending", label: "pending" },
      { id: "graduated", label: "graduated" },
    ],
  },
  {
    label: "Study Status",
    name: "studyStatus",
    componentType: "select",
    options: [
      { id: "continuing", label: "continuing" },
      { id: "completed", label: "completed" },
    ],
  },
];
  

// for selecting department when creating or enrolling a student
export const departmentSelectControl = (departments = []) => ({
  label: "Department",
  name: "departmentId",
  componentType: "select",   // tells CommonForm to render <Select>
  options: departments.map((dept) => ({
    id: dept._id,            // CommonForm expects id + label
    label: dept.name,
  })),
  required: true,
});
