import { Component, OnInit, Output,Input, EventEmitter, HostListener } from '@angular/core';
import {  scdanimationScdAdgAnimations  ,scdanimationExpressionScdAefAnimationExpression    ,scdalarmScdAnimRangeDef      ,scdalarmScdAnimColorDef  ,scdanimationTouchScdAtfAnimationTouch            , componentConfigDef} from '@modeldir/model';
import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';
import { Subscription } from 'rxjs';
import { starServices } from 'starlib';
import { Starlib1 } from '../../Starlib1';
import { Router } from '@angular/router';
import { StarNotifyService } from '../../../services/starnotification.service';
import { TabAlignment } from '@progress/kendo-angular-layout';
declare function getParamConfig():any;

@Component({

  selector: 'app-scd-animation-properties',
  templateUrl: './scd-animation-properties.component.html',
  styleUrls: ['./scd-animation-properties.component.scss'],
  standalone: false
})
export class ScdAnimationPropertiesComponent implements OnInit {
  @Output() saveTriggerOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  constructor(public router: Router,public responsive: BreakpointObserver, private starNotify: StarNotifyService, public starServices: starServices, public starlib1: Starlib1) {
   this.router = router;
  this.title =  this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.component_title","");
    this.componentConfig = new componentConfigDef();
    this.paramConfig = getParamConfig();
  }
  public showToolBar = false;
  public paramConfig; 
  public title = '';
  public isPhonePortrait = false;
  public customerFacing = false;
  public isSearchScreen = false;
  public routineName = "scd_animation_properties";
  public alignment: TabAlignment = 'start';
  public selectedTab = 2;
  public masterParams;
  public gap: any = {
  	rows: 1,
  	columns: 1,
    };

  public componentConfig: componentConfigDef;

  public grid_0_SCD_ANIMATION : scdanimationScdAdgAnimations;
  public form_1_SCD_ANIMATION_EXPRESSION : scdanimationExpressionScdAefAnimationExpression;
  public form_2_SCD_ANIMATION_EXPRESSION : scdanimationExpressionScdAefAnimationExpression;
  public formtabs_3_SCD_ALARM : scdalarmScdAnimRangeDef;
  public formtabs_4_SCD_ALARM : scdalarmScdAnimRangeDef;
  public formtabs_5_SCD_ALARM : scdalarmScdAnimRangeDef;
  public formtabs_6_SCD_ALARM : scdalarmScdAnimColorDef;
  public form_7_SCD_ANIMATION_TOUCH : scdanimationTouchScdAtfAnimationTouch;
  public form_8_SCD_ANIMATION_EXPRESSION : scdanimationExpressionScdAefAnimationExpression;
  public formtabs_9_SCD_ALARM : scdalarmScdAnimRangeDef;
  public formtabs_10_SCD_ALARM : scdalarmScdAnimRangeDef;
  public formtabs_11_SCD_ALARM : scdalarmScdAnimRangeDef;
  public formtabs_12_SCD_ALARM : scdalarmScdAnimRangeDef;
  public  SCD_ANIMATIONGrid_0Config : componentConfigDef;
  public  hide_comp_1 = false
  public  comp_title_1 = "Animations";
  public  SCD_ANIMATION_EXPRESSIONForm_1Config : componentConfigDef;
  public  hide_comp_2 = false
  public  comp_title_2 = "Visibility";
  public  SCD_ANIMATION_EXPRESSIONForm_2Config : componentConfigDef;
  public  hide_comp_3 = false
  public  comp_title_3 = "Fill";
  public  SCD_ALARMFormtabs_3Config : componentConfigDef;
  public  hide_comp_4 = false
  public  comp_title_4 = "Rotation";
  public  SCD_ALARMFormtabs_4Config : componentConfigDef;
  public  hide_comp_5 = false
  public  comp_title_5 = "Width";
  public  SCD_ALARMFormtabs_5Config : componentConfigDef;
  public  hide_comp_6 = false
  public  comp_title_6 = "Height";
  public  SCD_ALARMFormtabs_6Config : componentConfigDef;
  public  hide_comp_7 = false
  public  comp_title_7 = "Color";
  public  SCD_ANIMATION_TOUCHForm_7Config : componentConfigDef;
  public  hide_comp_8 = false
  public  comp_title_8 = "Touch";
  public  SCD_ANIMATION_EXPRESSIONForm_8Config : componentConfigDef;
  public  hide_comp_9 = false
  public  comp_title_9 = "Hyperlink";
  public  SCD_ALARMFormtabs_9Config : componentConfigDef;
  public  hide_comp_10 = false
  public  comp_title_10 = "Vertical Slider";
  public  SCD_ALARMFormtabs_10Config : componentConfigDef;
  public  hide_comp_11 = false
  public  comp_title_11 = "Horizontal Slider";
  public  SCD_ALARMFormtabs_11Config : componentConfigDef;
  public  hide_comp_12 = false
  public  comp_title_12 = "Vertical Position";
  public  SCD_ALARMFormtabs_12Config : componentConfigDef;
  public  hide_comp_13 = false
  public  comp_title_13 = "Horizontal Position";
  public PDFfileName = this.title + ".PDF";
  public routineAuth = "ScdAnimationProperties";

  public ngAfterViewInit() {
    this.starServices.setRTL();
  }
  private componentConfigChangeEvent!: Subscription;
  public compSelector = 'app-scd-animation-properties';
  public masterKeyNameArr = ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];

  public masterINSERT = 'INSERT_SCD_ANIMATION';
  public masterDataSource = 'SCD_ANIMATION';
  public showForm=false;
  public showApproveReject:boolean = false;
  public DSP_ORDERSFormConfig: componentConfigDef;
  ngOnInit(): void {
    this.starServices.actOnParamConfig(this, this.routineName );
      this.responsive 
      .observe([Breakpoints.HandsetPortrait]) 
      .subscribe((state: BreakpointState) => { 
      this.isPhonePortrait = false; 
        if (state.matches) { 
       this.isPhonePortrait = true; 
        } 
      }); 
  this.componentConfigChangeEvent = this.starNotify.subscribeEvent<componentConfigDef>('componentConfigDef', componentConfig => {
  	if (componentConfig.eventFrom != this.compSelector) {
  	   if (componentConfig.eventTo.includes(this.compSelector)|| componentConfig.eventTo.includes('any'))  {
  		  this.handleComponentConfig(componentConfig);
  	   }
  	}
   });
    this.initComponents();
  }

  async initComponents(){
    await this.starServices.sleep(200);
    // to stop initial loading remove [executeQueryInput]="form_dsp_template"  from this (parent) html file
   this.SCD_ANIMATIONGrid_0Config = new componentConfigDef();
   this.SCD_ANIMATIONGrid_0Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID1","Animations");
   this.SCD_ANIMATIONGrid_0Config.isMaster = true;
   this.SCD_ANIMATIONGrid_0Config.isSearchScreen = this.isSearchScreen;
   this.SCD_ANIMATIONGrid_0Config.masterSelector = 'app-scd-animation-properties';
	if (this.visibleOK_BTNS) 
   	this.SCD_ANIMATIONGrid_0Config.showToolBar = !this.visibleOK_BTNS; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ANIMATIONGrid_0Config.queryable = false;
     this.SCD_ANIMATIONGrid_0Config.removeable = false;
     this.SCD_ANIMATIONGrid_0Config.updateable = false;
     this.SCD_ANIMATIONGrid_0Config.navigable = false;
     this.SCD_ANIMATIONGrid_0Config.insertable = false;
   }
   this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef();
   this.SCD_ANIMATION_EXPRESSIONForm_1Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID2","Visibility");
   this.SCD_ANIMATION_EXPRESSIONForm_1Config.isChild = true;
   this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ANIMATION_EXPRESSIONForm_1Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ANIMATION_EXPRESSIONForm_1Config.screenTitle = this.comp_title_2; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ANIMATION_EXPRESSIONForm_1Config.navigable = false;
     //this.SCD_ANIMATION_EXPRESSIONForm_1Config.insertable = true;
     //this.SCD_ANIMATION_EXPRESSIONForm_1Config.removeable = true;
   }
   this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef();
   this.SCD_ANIMATION_EXPRESSIONForm_2Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID3","Fill");
   this.SCD_ANIMATION_EXPRESSIONForm_2Config.isChild = true;
   this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ANIMATION_EXPRESSIONForm_2Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ANIMATION_EXPRESSIONForm_2Config.screenTitle = this.comp_title_3; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ANIMATION_EXPRESSIONForm_2Config.navigable = false;
     //this.SCD_ANIMATION_EXPRESSIONForm_2Config.insertable = true;
     //this.SCD_ANIMATION_EXPRESSIONForm_2Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_3Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_3Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID4","Rotation");
   this.SCD_ALARMFormtabs_3Config.isChild = true;
   this.SCD_ALARMFormtabs_3Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_3Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_3Config.screenTitle = this.comp_title_4; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_3Config.navigable = false;
     //this.SCD_ALARMFormtabs_3Config.insertable = true;
     //this.SCD_ALARMFormtabs_3Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_4Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_4Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID5","Width");
   this.SCD_ALARMFormtabs_4Config.isChild = true;
   this.SCD_ALARMFormtabs_4Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_4Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_4Config.screenTitle = this.comp_title_5; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_4Config.navigable = false;
     //this.SCD_ALARMFormtabs_4Config.insertable = true;
     //this.SCD_ALARMFormtabs_4Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_5Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_5Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID6","Height");
   this.SCD_ALARMFormtabs_5Config.isChild = true;
   this.SCD_ALARMFormtabs_5Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_5Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_5Config.screenTitle = this.comp_title_6; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_5Config.navigable = false;
     //this.SCD_ALARMFormtabs_5Config.insertable = true;
     //this.SCD_ALARMFormtabs_5Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_6Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_6Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID7","Color");
   this.SCD_ALARMFormtabs_6Config.isChild = true;
   this.SCD_ALARMFormtabs_6Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_6Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_6Config.screenTitle = this.comp_title_7; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_6Config.navigable = false;
     //this.SCD_ALARMFormtabs_6Config.insertable = true;
     //this.SCD_ALARMFormtabs_6Config.removeable = true;
   }
   this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef();
   this.SCD_ANIMATION_TOUCHForm_7Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID8","Touch");
   this.SCD_ANIMATION_TOUCHForm_7Config.isChild = true;
   this.SCD_ANIMATION_TOUCHForm_7Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ANIMATION_TOUCHForm_7Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ANIMATION_TOUCHForm_7Config.screenTitle = this.comp_title_8; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ANIMATION_TOUCHForm_7Config.navigable = false;
     //this.SCD_ANIMATION_TOUCHForm_7Config.insertable = true;
     //this.SCD_ANIMATION_TOUCHForm_7Config.removeable = true;
   }
   this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef();
   this.SCD_ANIMATION_EXPRESSIONForm_8Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID9","Hyperlink");
   this.SCD_ANIMATION_EXPRESSIONForm_8Config.isChild = true;
   this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ANIMATION_EXPRESSIONForm_8Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ANIMATION_EXPRESSIONForm_8Config.screenTitle = this.comp_title_9; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ANIMATION_EXPRESSIONForm_8Config.navigable = false;
     //this.SCD_ANIMATION_EXPRESSIONForm_8Config.insertable = true;
     //this.SCD_ANIMATION_EXPRESSIONForm_8Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_9Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_9Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID10","Vertical Slider");
   this.SCD_ALARMFormtabs_9Config.isChild = true;
   this.SCD_ALARMFormtabs_9Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_9Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_9Config.screenTitle = this.comp_title_10; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_9Config.navigable = false;
     //this.SCD_ALARMFormtabs_9Config.insertable = true;
     //this.SCD_ALARMFormtabs_9Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_10Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_10Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID11","Horizontal Slider");
   this.SCD_ALARMFormtabs_10Config.isChild = true;
   this.SCD_ALARMFormtabs_10Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_10Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_10Config.screenTitle = this.comp_title_11; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_10Config.navigable = false;
     //this.SCD_ALARMFormtabs_10Config.insertable = true;
     //this.SCD_ALARMFormtabs_10Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_11Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_11Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID12","Vertical Position");
   this.SCD_ALARMFormtabs_11Config.isChild = true;
   this.SCD_ALARMFormtabs_11Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_11Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_11Config.screenTitle = this.comp_title_12; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_11Config.navigable = false;
     //this.SCD_ALARMFormtabs_11Config.insertable = true;
     //this.SCD_ALARMFormtabs_11Config.removeable = true;
   }
   this.SCD_ALARMFormtabs_12Config = new componentConfigDef();
   this.SCD_ALARMFormtabs_12Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID13","Horizontal Position");
   this.SCD_ALARMFormtabs_12Config.isChild = true;
   this.SCD_ALARMFormtabs_12Config.masterSelector = 'app-scd-animation-properties';
   this.SCD_ALARMFormtabs_12Config.showToolBar = !this.visibleOK_BTNS; 
   this.SCD_ALARMFormtabs_12Config.screenTitle = this.comp_title_13; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ALARMFormtabs_12Config.navigable = false;
     //this.SCD_ALARMFormtabs_12Config.insertable = true;
     //this.SCD_ALARMFormtabs_12Config.removeable = true;
   }
  }
  public ngOnDestroy(): void {
     // Unsubscribe the event once not needed.
     if (typeof this.componentConfigChangeEvent !== 'undefined') this.componentConfigChangeEvent.unsubscribe();
  }
  public readCompletedHandler( form_SCD_ANIMATION) {
    let masterKeyArr = [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    let masterKeyNameArr = ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
     if (this.isSearchScreen == true) 
	  {
    	this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef();
    	this.SCD_ANIMATION_EXPRESSIONForm_1Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef();
    	this.SCD_ANIMATION_EXPRESSIONForm_2Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_3Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_3Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_4Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_4Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_5Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_5Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_6Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_6Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef();
    	this.SCD_ANIMATION_TOUCHForm_7Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef();
    	this.SCD_ANIMATION_EXPRESSIONForm_8Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_9Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_9Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_10Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_10Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_11Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_11Config.formattedWhere  = form_SCD_ANIMATION;
    	this.SCD_ALARMFormtabs_12Config = new componentConfigDef();
    	this.SCD_ALARMFormtabs_12Config.formattedWhere  = form_SCD_ANIMATION;
    	return;
	  }
    //this.form_1_SCD_ANIMATION_EXPRESSION = new scdanimationExpressionScdAefAnimationExpression();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.form_1_SCD_ANIMATION_EXPRESSION[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef();
    this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ANIMATION_EXPRESSIONForm_1Config.queryable = false;
     //this.SCD_ANIMATION_EXPRESSIONForm_1Config.removeable = true;
     //this.SCD_ANIMATION_EXPRESSIONForm_1Config.updateable = true;
   }
    //this.form_2_SCD_ANIMATION_EXPRESSION = new scdanimationExpressionScdAefAnimationExpression();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.form_2_SCD_ANIMATION_EXPRESSION[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef();
    this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ANIMATION_EXPRESSIONForm_2Config.queryable = false;
     //this.SCD_ANIMATION_EXPRESSIONForm_2Config.removeable = true;
     //this.SCD_ANIMATION_EXPRESSIONForm_2Config.updateable = true;
   }
    //this.formtabs_3_SCD_ALARM = new scdalarmScdAnimRangeDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_3_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_3Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_3Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_3Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_3Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_3Config.queryable = false;
     //this.SCD_ALARMFormtabs_3Config.removeable = true;
     //this.SCD_ALARMFormtabs_3Config.updateable = true;
   }
    //this.formtabs_4_SCD_ALARM = new scdalarmScdAnimRangeDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_4_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_4Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_4Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_4Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_4Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_4Config.queryable = false;
     //this.SCD_ALARMFormtabs_4Config.removeable = true;
     //this.SCD_ALARMFormtabs_4Config.updateable = true;
   }
    //this.formtabs_5_SCD_ALARM = new scdalarmScdAnimRangeDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_5_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_5Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_5Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_5Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_5Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_5Config.queryable = false;
     //this.SCD_ALARMFormtabs_5Config.removeable = true;
     //this.SCD_ALARMFormtabs_5Config.updateable = true;
   }
    //this.formtabs_6_SCD_ALARM = new scdalarmScdAnimColorDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_6_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_6Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_6Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_6Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_6Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_6Config.queryable = false;
     //this.SCD_ALARMFormtabs_6Config.removeable = true;
     //this.SCD_ALARMFormtabs_6Config.updateable = true;
   }
    //this.form_7_SCD_ANIMATION_TOUCH = new scdanimationTouchScdAtfAnimationTouch();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.form_7_SCD_ANIMATION_TOUCH[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef();
    this.SCD_ANIMATION_TOUCHForm_7Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_TOUCHForm_7Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ANIMATION_TOUCHForm_7Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ANIMATION_TOUCHForm_7Config.queryable = false;
     //this.SCD_ANIMATION_TOUCHForm_7Config.removeable = true;
     //this.SCD_ANIMATION_TOUCHForm_7Config.updateable = true;
   }
    //this.form_8_SCD_ANIMATION_EXPRESSION = new scdanimationExpressionScdAefAnimationExpression();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.form_8_SCD_ANIMATION_EXPRESSION[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef();
    this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ANIMATION_EXPRESSIONForm_8Config.queryable = false;
     //this.SCD_ANIMATION_EXPRESSIONForm_8Config.removeable = true;
     //this.SCD_ANIMATION_EXPRESSIONForm_8Config.updateable = true;
   }
    //this.formtabs_9_SCD_ALARM = new scdalarmScdAnimRangeDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_9_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_9Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_9Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_9Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_9Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_9Config.queryable = false;
     //this.SCD_ALARMFormtabs_9Config.removeable = true;
     //this.SCD_ALARMFormtabs_9Config.updateable = true;
   }
    //this.formtabs_10_SCD_ALARM = new scdalarmScdAnimRangeDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_10_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_10Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_10Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_10Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_10Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_10Config.queryable = false;
     //this.SCD_ALARMFormtabs_10Config.removeable = true;
     //this.SCD_ALARMFormtabs_10Config.updateable = true;
   }
    //this.formtabs_11_SCD_ALARM = new scdalarmScdAnimRangeDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_11_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_11Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_11Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_11Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_11Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_11Config.queryable = false;
     //this.SCD_ALARMFormtabs_11Config.removeable = true;
     //this.SCD_ALARMFormtabs_11Config.updateable = true;
   }
    //this.formtabs_12_SCD_ALARM = new scdalarmScdAnimRangeDef();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.formtabs_12_SCD_ALARM[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ALARMFormtabs_12Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_12Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_12Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
    this.SCD_ALARMFormtabs_12Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ALARMFormtabs_12Config.queryable = false;
     //this.SCD_ALARMFormtabs_12Config.removeable = true;
     //this.SCD_ALARMFormtabs_12Config.updateable = true;
   }
  }
  async clearCompletedHandler( form_SCD_ANIMATION) {
     //await this.starServices.sleep(200);
    this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_3Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_4Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_5Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_6Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_9Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_10Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_11Config = new componentConfigDef();
     //await this.starServices.sleep(200);
    this.SCD_ALARMFormtabs_12Config = new componentConfigDef();
  }
  public keyNameArr = ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];

  public callreadSavedMaster( ) {
    let masterTable = 'SCD_ANIMATION' 
     }
  public sendToMaster(componentConfig){ 
  	this.SCD_ANIMATIONGrid_0Config = new componentConfigDef(); 
  	this.SCD_ANIMATIONGrid_0Config = componentConfig; 
 } 
  public sendToOrder(componentConfig){  
  	this.DSP_ORDERSFormConfig = new componentConfigDef();  
  	this.DSP_ORDERSFormConfig = componentConfig;  
    }  
  public closeApproveReject() {
      this.showApproveReject = false;
    }
  public sendToChildren(componentConfig, pageNo){ 
   if ( (pageNo + 1) == 2){
  	this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef(); 
  	this.SCD_ANIMATION_EXPRESSIONForm_1Config = componentConfig; 
   }
   if ( (pageNo + 1) == 3){
  	this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef(); 
  	this.SCD_ANIMATION_EXPRESSIONForm_2Config = componentConfig; 
   }
   if ( (pageNo + 1) == 4){
  	this.SCD_ALARMFormtabs_3Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_3Config = componentConfig; 
   }
   if ( (pageNo + 1) == 5){
  	this.SCD_ALARMFormtabs_4Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_4Config = componentConfig; 
   }
   if ( (pageNo + 1) == 6){
  	this.SCD_ALARMFormtabs_5Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_5Config = componentConfig; 
   }
   if ( (pageNo + 1) == 7){
  	this.SCD_ALARMFormtabs_6Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_6Config = componentConfig; 
   }
   if ( (pageNo + 1) == 8){
  	this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef(); 
  	this.SCD_ANIMATION_TOUCHForm_7Config = componentConfig; 
   }
   if ( (pageNo + 1) == 9){
  	this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef(); 
  	this.SCD_ANIMATION_EXPRESSIONForm_8Config = componentConfig; 
   }
   if ( (pageNo + 1) == 10){
  	this.SCD_ALARMFormtabs_9Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_9Config = componentConfig; 
   }
   if ( (pageNo + 1) == 11){
  	this.SCD_ALARMFormtabs_10Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_10Config = componentConfig; 
   }
   if ( (pageNo + 1) == 12){
  	this.SCD_ALARMFormtabs_11Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_11Config = componentConfig; 
   }
   if ( (pageNo + 1) == 13){
  	this.SCD_ALARMFormtabs_12Config = new componentConfigDef(); 
  	this.SCD_ALARMFormtabs_12Config = componentConfig; 
   }
 } 
  public saveCompletedHandler( form_SCD_ANIMATION) {
 let key:any = [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE]; 
 if ( key != '') { 
    this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef();
    this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef();
    this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_3Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_3Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_3Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_3Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_4Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_4Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_4Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_4Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_5Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_5Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_5Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_5Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_6Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_6Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_6Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_6Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef();
    this.SCD_ANIMATION_TOUCHForm_7Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ANIMATION_TOUCHForm_7Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_TOUCHForm_7Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef();
    this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_9Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_9Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_9Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_9Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_10Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_10Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_10Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_10Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_11Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_11Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_11Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_11Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.SCD_ALARMFormtabs_12Config = new componentConfigDef();
    this.SCD_ALARMFormtabs_12Config.masterSaved = form_SCD_ANIMATION;
    this.SCD_ALARMFormtabs_12Config.masterKeyArr =  [form_SCD_ANIMATION.ANIMATION_ID,form_SCD_ANIMATION.SHAPE_ID,form_SCD_ANIMATION.ANIMATION_TYPE];
    this.SCD_ALARMFormtabs_12Config.masterKeyNameArr =  ["ANIMATION_ID","SHAPE_ID","ANIMATION_TYPE"];
  
    this.saveTriggerOutput.emit(form_SCD_ANIMATION);
  } 
      }
  public saveCompletedHandler2( event) {
      this.saveTriggerOutput.emit(event)
  }
  public saveTriggerHandler(event){
        }
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Input() public set detail_Input(form: any) {
    if (typeof form !== "undefined")
    {
        this.grid_0_SCD_ANIMATION = form;
    }
  }

  public validForms =[true,true,true,true,true,true,true]; //length should be number of components
  public formValidationChangedMD(e,fornNum) { //check if any component is not valid and emit screen status
    this.validForms[fornNum-1] = e;
    let formValidation = true;
    for (let i =0; i< this.validForms.length; i++) {
      formValidation = formValidation && this.validForms[i];
    }
    this.formValidationChangedOutput.emit(formValidation)
  }
  public onComponentConfig_Output(ComponentConfig)

	{
		if (typeof ComponentConfig !== 'undefined') {
			this.setComponentConfig_Output.emit(ComponentConfig);
			if (ComponentConfig.hideComponents != null) {
				for (let i = 2; i < 20; i++) {
					let comp_name = 'hide_comp_' + i;
					if (typeof this[comp_name] !== 'undefined') {
						this[comp_name] = true;
					}
				}
				for (let i = 0; i < ComponentConfig.hideComponents.length; i++) {
					let comp = ComponentConfig.hideComponents[i];
					this.selectedTab = comp;
					let comp_name = 'hide_comp_' + comp;
					this[comp_name] = false;
				}
			}
		}
	}
	  @Input() public set setComponentConfig_Input(ComponentConfig: componentConfigDef) {
    this.handleComponentConfig(ComponentConfig);
    } 
    public setSteps(object){
    if (typeof object.steps != 'undefined'){
    		let newSteps=[];
    		for (let i =object.showafter; i<object.steps.length;i++){
    		let key = 'etr_ent_tem_wf.etr_ent_tem_wf.compsTitleID' + (i+ 1);
    		let defaultVal = object.steps[i].label;
    		let val = object.starServices.getNLS([],key ,defaultVal);
    		let rec = {
    	 		label : val,
    	 		compNo : object.steps[i].compNo
    		}
    		console.log('setSteps:',key, val,object.steps[i] ,rec )
    		newSteps.push(rec);
    		}
    	object.steps = newSteps;
   	 }
    }
    public handleComponentConfig(ComponentConfig:any) {
    if (this.paramConfig.DEBUG_FLAG) console.log("ComponentConfig:ScdAnimationPropertiesComponent:",ComponentConfig);
    if (typeof ComponentConfig !== "undefined"){
       this.componentConfig = this.starServices.setComponentConfig(ComponentConfig, this.componentConfig  );
       if (ComponentConfig.languageChanged != null) { 
           setTimeout(() => {
             this.SCD_ANIMATIONGrid_0Config = new componentConfigDef();
             this.SCD_ANIMATIONGrid_0Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ANIMATIONGrid_0Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID1","Animations");
             this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef();
             this.SCD_ANIMATION_EXPRESSIONForm_1Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ANIMATION_EXPRESSIONForm_1Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID2","Visibility");
             this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef();
             this.SCD_ANIMATION_EXPRESSIONForm_2Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ANIMATION_EXPRESSIONForm_2Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID3","Fill");
             this.SCD_ALARMFormtabs_3Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_3Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_3Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID4","Rotation");
             this.SCD_ALARMFormtabs_4Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_4Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_4Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID5","Width");
             this.SCD_ALARMFormtabs_5Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_5Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_5Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID6","Height");
             this.SCD_ALARMFormtabs_6Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_6Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_6Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID7","Color");
             this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef();
             this.SCD_ANIMATION_TOUCHForm_7Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ANIMATION_TOUCHForm_7Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID8","Touch");
             this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef();
             this.SCD_ANIMATION_EXPRESSIONForm_8Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ANIMATION_EXPRESSIONForm_8Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID9","Hyperlink");
             this.SCD_ALARMFormtabs_9Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_9Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_9Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID10","Vertical Slider");
             this.SCD_ALARMFormtabs_10Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_10Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_10Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID11","Horizontal Slider");
             this.SCD_ALARMFormtabs_11Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_11Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_11Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID12","Vertical Position");
             this.SCD_ALARMFormtabs_12Config = new componentConfigDef();
             this.SCD_ALARMFormtabs_12Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ALARMFormtabs_12Config.title = this.starServices.getNLS([],"scd_animation_properties.scd_animation_properties.compsTitleID13","Horizontal Position");
           this.setSteps(this);
           }, 500);
       }
  
       this.SCD_ANIMATIONGrid_0Config = new componentConfigDef();
       this.SCD_ANIMATION_EXPRESSIONForm_1Config = new componentConfigDef();
       this.SCD_ANIMATION_EXPRESSIONForm_2Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_3Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_4Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_5Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_6Config = new componentConfigDef();
       this.SCD_ANIMATION_TOUCHForm_7Config = new componentConfigDef();
       this.SCD_ANIMATION_EXPRESSIONForm_8Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_9Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_10Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_11Config = new componentConfigDef();
       this.SCD_ALARMFormtabs_12Config = new componentConfigDef();
   		
       if (ComponentConfig.masterParams != null) {
              this.SCD_ANIMATIONGrid_0Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_3Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_4Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_5Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_6Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ANIMATION_TOUCHForm_7Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_9Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_10Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_11Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ALARMFormtabs_12Config.masterParams = ComponentConfig.masterParams;
   		
       }
       if (ComponentConfig.showToolBar != null) {
              this.SCD_ANIMATIONGrid_0Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ANIMATION_EXPRESSIONForm_1Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ANIMATION_EXPRESSIONForm_2Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_3Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_4Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_5Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_6Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ANIMATION_TOUCHForm_7Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ANIMATION_EXPRESSIONForm_8Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_9Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_10Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_11Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ALARMFormtabs_12Config.showToolBar = ComponentConfig.showToolBar;
       }
       if (ComponentConfig.screenTitle != null) {
              this.SCD_ANIMATIONGrid_0Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ANIMATION_EXPRESSIONForm_1Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ANIMATION_EXPRESSIONForm_2Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_3Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_4Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_5Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_6Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ANIMATION_TOUCHForm_7Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ANIMATION_EXPRESSIONForm_8Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_9Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_10Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_11Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ALARMFormtabs_12Config.screenTitle = ComponentConfig.screenTitle;
       }
       if (ComponentConfig.masterSelector != null) {
              this.SCD_ANIMATIONGrid_0Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_3Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_4Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_5Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_6Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ANIMATION_TOUCHForm_7Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_9Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_10Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_11Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ALARMFormtabs_12Config.masterSelector = ComponentConfig.masterSelector;
       }
      if (ComponentConfig.masterSaved != null)//here1
      {
       this.SCD_ANIMATIONGrid_0Config.masterSaved = ComponentConfig.masterSaved;
      }
      if (ComponentConfig.newRec != null)
      {
       this.SCD_ANIMATIONGrid_0Config.newRec = ComponentConfig.newRec;
       this.SCD_ANIMATION_EXPRESSIONForm_1Config.newRec = ComponentConfig.newRec;
       this.SCD_ANIMATION_EXPRESSIONForm_2Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_3Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_4Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_5Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_6Config.newRec = ComponentConfig.newRec;
       this.SCD_ANIMATION_TOUCHForm_7Config.newRec = ComponentConfig.newRec;
       this.SCD_ANIMATION_EXPRESSIONForm_8Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_9Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_10Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_11Config.newRec = ComponentConfig.newRec;
       this.SCD_ALARMFormtabs_12Config.newRec = ComponentConfig.newRec;
      }
      if (ComponentConfig.clearScreen != null)
      {
       this.SCD_ANIMATIONGrid_0Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ANIMATION_EXPRESSIONForm_1Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ANIMATION_EXPRESSIONForm_2Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_3Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_4Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_5Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_6Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ANIMATION_TOUCHForm_7Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ANIMATION_EXPRESSIONForm_8Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_9Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_10Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_11Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ALARMFormtabs_12Config.clearScreen = ComponentConfig.clearScreen;
	   }
      if ((ComponentConfig.masterKeyArr != null) && (ComponentConfig.masterKeyNameArr != null) )
      {
       if ((ComponentConfig.masterKeyArr.length != 0) && (ComponentConfig.masterKeyNameArr.length != 0) )
       {
         this.SCD_ANIMATIONGrid_0Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ANIMATIONGrid_0Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ANIMATIONGrid_0Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ANIMATION_EXPRESSIONForm_1Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ANIMATION_EXPRESSIONForm_2Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_3Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_3Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_3Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_4Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_4Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_4Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_5Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_5Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_5Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_6Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_6Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_6Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ANIMATION_TOUCHForm_7Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ANIMATION_TOUCHForm_7Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ANIMATION_TOUCHForm_7Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ANIMATION_EXPRESSIONForm_8Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_9Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_9Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_9Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_10Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_10Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_10Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_11Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_11Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_11Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ALARMFormtabs_12Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ALARMFormtabs_12Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ALARMFormtabs_12Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
       }
      }
    }
  }
   public form_1_SCD_ANIMATION_EXPRESSIONOpened = false;
  public  form_1_SCD_ANIMATION_EXPRESSIONClose() { 
    this.form_1_SCD_ANIMATION_EXPRESSIONOpened = false;  
  }
  public  form_1_SCD_ANIMATION_EXPRESSIONOpen() { 
    this.form_1_SCD_ANIMATION_EXPRESSIONOpened = true;  
  }
  
  public form_2_SCD_ANIMATION_EXPRESSIONOpened = false;
  public  form_2_SCD_ANIMATION_EXPRESSIONClose() { 
    this.form_2_SCD_ANIMATION_EXPRESSIONOpened = false;  
  }
  public  form_2_SCD_ANIMATION_EXPRESSIONOpen() { 
    this.form_2_SCD_ANIMATION_EXPRESSIONOpened = true;  
  }
  
  public formtabs_3_SCD_ALARMOpened = false;
  public  formtabs_3_SCD_ALARMClose() { 
    this.formtabs_3_SCD_ALARMOpened = false;  
  }
  public  formtabs_3_SCD_ALARMOpen() { 
    this.formtabs_3_SCD_ALARMOpened = true;  
  }
  
  public formtabs_4_SCD_ALARMOpened = false;
  public  formtabs_4_SCD_ALARMClose() { 
    this.formtabs_4_SCD_ALARMOpened = false;  
  }
  public  formtabs_4_SCD_ALARMOpen() { 
    this.formtabs_4_SCD_ALARMOpened = true;  
  }
  
  public formtabs_5_SCD_ALARMOpened = false;
  public  formtabs_5_SCD_ALARMClose() { 
    this.formtabs_5_SCD_ALARMOpened = false;  
  }
  public  formtabs_5_SCD_ALARMOpen() { 
    this.formtabs_5_SCD_ALARMOpened = true;  
  }
  
  public formtabs_6_SCD_ALARMOpened = false;
  public  formtabs_6_SCD_ALARMClose() { 
    this.formtabs_6_SCD_ALARMOpened = false;  
  }
  public  formtabs_6_SCD_ALARMOpen() { 
    this.formtabs_6_SCD_ALARMOpened = true;  
  }
  
  public form_7_SCD_ANIMATION_TOUCHOpened = false;
  public  form_7_SCD_ANIMATION_TOUCHClose() { 
    this.form_7_SCD_ANIMATION_TOUCHOpened = false;  
  }
  public  form_7_SCD_ANIMATION_TOUCHOpen() { 
    this.form_7_SCD_ANIMATION_TOUCHOpened = true;  
  }
  
  public form_8_SCD_ANIMATION_EXPRESSIONOpened = false;
  public  form_8_SCD_ANIMATION_EXPRESSIONClose() { 
    this.form_8_SCD_ANIMATION_EXPRESSIONOpened = false;  
  }
  public  form_8_SCD_ANIMATION_EXPRESSIONOpen() { 
    this.form_8_SCD_ANIMATION_EXPRESSIONOpened = true;  
  }
  
  public formtabs_9_SCD_ALARMOpened = false;
  public  formtabs_9_SCD_ALARMClose() { 
    this.formtabs_9_SCD_ALARMOpened = false;  
  }
  public  formtabs_9_SCD_ALARMOpen() { 
    this.formtabs_9_SCD_ALARMOpened = true;  
  }
  
  public formtabs_10_SCD_ALARMOpened = false;
  public  formtabs_10_SCD_ALARMClose() { 
    this.formtabs_10_SCD_ALARMOpened = false;  
  }
  public  formtabs_10_SCD_ALARMOpen() { 
    this.formtabs_10_SCD_ALARMOpened = true;  
  }
  
  public formtabs_11_SCD_ALARMOpened = false;
  public  formtabs_11_SCD_ALARMClose() { 
    this.formtabs_11_SCD_ALARMOpened = false;  
  }
  public  formtabs_11_SCD_ALARMOpen() { 
    this.formtabs_11_SCD_ALARMOpened = true;  
  }
  
  public formtabs_12_SCD_ALARMOpened = false;
  public  formtabs_12_SCD_ALARMClose() { 
    this.formtabs_12_SCD_ALARMOpened = false;  
  }
  public  formtabs_12_SCD_ALARMOpen() { 
    this.formtabs_12_SCD_ALARMOpened = true;  
  }
  
 
	public ON_CLICK_OK(event){
    console.log('ON_CLICK_OK: Called');
		this.componentConfig = new componentConfigDef(); 
		this.componentConfig.masterSaved = true;
		this.handleComponentConfig(this.componentConfig); 
    ///
    setTimeout(() => {
      const config = new componentConfigDef();
      config.parentClose = true;  // Should be Close
      // Emit through setComponentConfig_Output
      this.setComponentConfig_Output.emit(config);
     }, 300);
    
	}
	
	public ON_CLICK_CANCEL(event: any): void {
  console.log('ON_CLICK_CANCEL: Called');
  
  // Create a new componentConfig with parentClose = true
  const config = new componentConfigDef();
  config.parentClose = true;
  config.eventFrom = this.compSelector;
  config.eventTo = ['any'];
  
  // Emit through setComponentConfig_Output
  this.setComponentConfig_Output.emit(config);
  
  console.log('ON_CLICK_CANCEL: parentClose emitted to parent');
}
	public  help_1Config : componentConfigDef;
  	public helpOpened = false;
	public ON_CLICK_HELP(event){
    	this.helpOpened = true;
	}
	public visibleOK_BTNS = true;
	
  }
